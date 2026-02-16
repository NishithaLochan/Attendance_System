from __future__ import annotations

import math

def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the distance between two points on Earth using the Haversine formula.
    Returns distance in kilometers.
    """
    # Radius of Earth in kilometers
    R = 6371.0
    
    # Convert degrees to radians
    lat1_rad = math.radians(lat1)
    lon1_rad = math.radians(lon1)
    lat2_rad = math.radians(lat2)
    lon2_rad = math.radians(lon2)
    
    # Differences
    dlat = lat2_rad - lat1_rad
    dlon = lon2_rad - lon1_rad
    
    # Haversine formula
    a = math.sin(dlat / 2)**2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(dlon / 2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    
    distance = R * c
    return distance

def is_within_geofence(
    user_lat: float,
    user_lon: float,
    office_lat: float,
    office_lon: float,
    radius_km: float
) -> tuple[bool, float]:
    """
    Check if user location is within the geofence radius.
    Returns (is_inside, distance_km)
    """
    distance = calculate_distance(user_lat, user_lon, office_lat, office_lon)
    is_inside = distance <= radius_km
    return is_inside, distance
