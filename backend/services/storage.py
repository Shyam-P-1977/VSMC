import os
import urllib.request
from io import BytesIO
from flask import current_app, send_file, send_from_directory


class LocalStorageDriver:
    """Stores uploaded attachments on the local filesystem."""

    def __init__(self, upload_folder):
        self.upload_folder = str(upload_folder)
        os.makedirs(self.upload_folder, exist_ok=True)

    def save(self, file_storage, stored_name: str) -> str:
        dest = os.path.join(self.upload_folder, stored_name)
        file_storage.save(dest)
        return stored_name

    def serve(self, stored_path: str, mime_type: str, filename: str):
        return send_from_directory(
            self.upload_folder,
            stored_path,
            mimetype=mime_type,
            as_attachment=False,
            download_name=filename,
        )


class CloudinaryStorageDriver:
    """Stores uploaded attachments in Cloudinary for ephemeral cloud filesystems."""

    def __init__(self, cloud_name: str, api_key: str, api_secret: str):
        import cloudinary
        import cloudinary.uploader

        if cloud_name and api_key and api_secret:
            cloudinary.config(
                cloud_name=cloud_name,
                api_key=api_key,
                api_secret=api_secret,
                secure=True,
            )
        elif os.environ.get('CLOUDINARY_URL'):
            cloudinary.config(secure=True)
        else:
            raise RuntimeError(
                'Cloudinary credentials are required when STORAGE_BACKEND=cloudinary.'
            )
        self._uploader = cloudinary.uploader

    def save(self, file_storage, stored_name: str) -> str:
        public_id = os.path.splitext(stored_name)[0]
        result = self._uploader.upload(
            file_storage,
            folder='vscms/attachments',
            public_id=public_id,
            resource_type='image',
            overwrite=True,
        )
        return result['secure_url']

    def serve(self, stored_path: str, mime_type: str, filename: str):
        if stored_path.startswith(('http://', 'https://')):
            with urllib.request.urlopen(stored_path, timeout=15) as resp:
                data = resp.read()
            return send_file(
                BytesIO(data),
                mimetype=mime_type,
                as_attachment=False,
                download_name=filename,
            )
        return LocalStorageDriver(current_app.config['UPLOAD_FOLDER']).serve(
            stored_path, mime_type, filename
        )


def get_storage_driver():
    backend = current_app.config.get('STORAGE_BACKEND', 'local').lower()
    if backend == 'cloudinary':
        return CloudinaryStorageDriver(
            cloud_name=current_app.config.get('CLOUDINARY_CLOUD_NAME', ''),
            api_key=current_app.config.get('CLOUDINARY_API_KEY', ''),
            api_secret=current_app.config.get('CLOUDINARY_API_SECRET', ''),
        )
    return LocalStorageDriver(current_app.config['UPLOAD_FOLDER'])

