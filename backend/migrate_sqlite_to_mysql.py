"""Copy a current VSCMS SQLite database into an empty MySQL database."""

import argparse
from datetime import date
from pathlib import Path

from sqlalchemy import create_engine, func, inspect, select
from sqlalchemy.engine import URL, make_url
from sqlalchemy.exc import SQLAlchemyError

import models  # Registers the application schema.
from config import Config, basedir
from extensions import db


def fix_legacy_slot(row):
    center_id, slot_date = row['center_id'], row['Date']
    if not isinstance(center_id, str):
        return False
    try:
        if (date.fromisoformat(center_id).isoformat() == center_id
                and isinstance(slot_date, str) and slot_date.isascii() and slot_date.isdecimal()):
            row['center_id'], row['Date'] = int(slot_date), center_id
            return True
    except ValueError:
        pass
    raise ValueError(f'Slot {row["Slot_ID"]} has an invalid center ID and cannot be converted safely.')


def copy_database(source_path, target_url):
    target_url = make_url(target_url)
    if target_url.drivername != 'mysql+pymysql' or not target_url.database:
        raise ValueError('DATABASE_URL must name a MySQL database using mysql+pymysql.')

    source_path = source_path.resolve(strict=True)
    source_url = URL.create('sqlite', database=source_path.as_uri(), query={'mode': 'ro', 'uri': 'true'})
    source_engine = create_engine(source_url, hide_parameters=True)
    target_engine = create_engine(target_url, hide_parameters=True, **Config.SQLALCHEMY_ENGINE_OPTIONS)
    tables = db.metadata.sorted_tables
    counts = {}
    deferred_updates = []
    repaired_slots = 0

    try:
        with source_engine.connect() as source:
            source.exec_driver_sql('BEGIN')
            if source.exec_driver_sql('PRAGMA foreign_key_check').first() is not None:
                raise ValueError('The SQLite database has foreign key violations. Repair the source before migrating.')

            source_schema = inspect(source)
            if 'attachment_contents' not in source_schema.get_table_names():
                # Earlier local installations stored all photo bytes on disk.
                tables = [table for table in tables if table.name != 'attachment_contents']
            if set(source_schema.get_table_names()) != {table.name for table in tables}:
                raise ValueError('The SQLite tables do not match the current application schema.')
            for table in tables:
                source_columns = {column['name'] for column in source_schema.get_columns(table.name)}
                if source_columns != {column.name for column in table.columns}:
                    raise ValueError(f'The SQLite columns in {table.name} do not match the current schema.')

            db.metadata.create_all(target_engine)
            with target_engine.begin() as target:
                for table in tables:
                    if target.execute(select(table.primary_key.columns.values()[0]).limit(1)).first() is not None:
                        raise ValueError(f'Target table {table.name} already contains data. Use an empty database.')

                for table in tables:
                    primary_key = table.primary_key.columns.values()[0]
                    # Insert both sides of the center/owner cycle before restoring their links.
                    deferred_columns = {key.parent.key for key in table.foreign_keys if key.use_alter}
                    counts[table.name] = 0
                    for batch in source.execute(select(table)).mappings().partitions(500):
                        rows = [dict(row) for row in batch]
                        for row in rows:
                            if table.name == 'time_slots' and fix_legacy_slot(row):
                                repaired_slots += 1
                            links = {key: row[key] for key in deferred_columns if row[key] is not None}
                            if links:
                                deferred_updates.append(
                                    table.update().where(primary_key == row[primary_key.key]).values(**links)
                                )
                                row.update(dict.fromkeys(links))
                        target.execute(table.insert(), rows)
                        counts[table.name] += len(rows)

                for update in deferred_updates:
                    target.execute(update)
                for table in tables:
                    if target.scalar(select(func.count()).select_from(table)) != counts[table.name]:
                        raise RuntimeError(f'Row count mismatch in {table.name}. The copy was rolled back.')
    finally:
        source_engine.dispose()
        target_engine.dispose()

    return counts, repaired_slots


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, nargs='?', default=basedir / 'vscms.db')
    args = parser.parse_args()
    if not Config.SQLALCHEMY_DATABASE_URI:
        parser.error('Set DATABASE_URL to the empty MySQL database before running the transfer.')

    try:
        counts, repaired_slots = copy_database(args.source, Config.SQLALCHEMY_DATABASE_URI)
    except (OSError, ValueError, SQLAlchemyError) as error:
        parser.exit(1, f'Migration stopped: {error}\n')
    for table, count in counts.items():
        print(f'{table}: {count}')
    print(f'Migrated {sum(counts.values())} rows across {len(counts)} tables.')
    if repaired_slots:
        print(f'Corrected {repaired_slots} legacy slot rows with swapped date and center columns in MySQL.')


if __name__ == '__main__':
    main()
