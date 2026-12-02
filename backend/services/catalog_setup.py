from extensions import db
from models import Service


CATALOG = [
    ("General Service", "Comprehensive multi-point vehicle inspection, engine oil check, fluid top-up, and air filter cleaning.", 1999.0, 2.5),
    ("Oil Change", "Engine oil flush and premium synthetic engine oil replacement with OEM oil filter.", 899.0, 1.0),
    ("Brake Repair", "Front and rear brake pad inspection, disc caliper cleaning, and hydraulic fluid check.", 1299.0, 1.5),
    ("Engine Check-up", "Electronic OBD-II diagnostic scanning, spark plug testing, and powertrain performance analysis.", 1499.0, 2.0),
    ("Battery Replacement", "Battery health testing, terminal anti-corrosion treatment, and battery replacement service.", 499.0, 0.5),
    ("Wheel Alignment & Balancing", "Computerized 3D 4-wheel alignment and high-speed precision wheel balancing.", 799.0, 1.0),
    ("AC Service", "Cabin HVAC cooling coil cleaning, AC gas refrigerant recharge, and cabin disinfection.", 1799.0, 2.0),
    ("Car Wash & Cleaning", "High-pressure foam exterior wash, underbody rinse, and interior vacuum detailing.", 599.0, 1.0),
    ("Emergency Breakdown Assistance", "On-road emergency diagnostic dispatch, battery jump-start, and roadside towing support.", 2499.0, 1.5),
    ("Emergency Fuel Delivery", "On-spot delivery of up to 5 liters of verified emergency fuel directly to vehicle location.", 699.0, 0.5),
    ("Pick-up & Drop Service", "Convenient door-to-door vehicle valet pick-up and drop by verified workshop personnel.", 399.0, 1.0)
]


def ensure_catalog():
    created_catalog = {}
    for name, desc, price, hrs in CATALOG:
        svc = Service.query.filter_by(Name=name).first()
        if not svc:
            svc = Service(Name=name, Description=desc, Base_Price=price, Estimated_Hours=hrs, Is_Active=True)
            db.session.add(svc)
            db.session.flush()
        created_catalog[name] = svc
    return created_catalog
