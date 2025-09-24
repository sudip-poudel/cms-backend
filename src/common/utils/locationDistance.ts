type SiteLocaion = {
  latitude: number;
  longitude: number;
};
export const locationDistance = (
  locationA: SiteLocaion,
  locationB: SiteLocaion,
) => {
  const earthRadius = 6371e3;

  const toRadians = (deg: number) => deg * (Math.PI / 180);

  const lon1 = locationA.longitude;
  const lat1 = locationA.latitude;
  const lon2 = locationB.longitude;
  const lat2 = locationB.latitude;

  const phi1 = toRadians(lat1);
  const phi2 = toRadians(lat2);
  const deltaPhi = toRadians(lat2 - lat1);
  const deltaLambda = toRadians(lon2 - lon1);

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) *
      Math.cos(phi2) *
      Math.sin(deltaLambda / 2) *
      Math.sin(deltaLambda / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  const d = earthRadius * c;

  return d;
};
