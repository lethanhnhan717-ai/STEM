export interface WeatherParameters {
  windSpeed: number;
  coriolis: number;
  noise: number;
  steps: number;
  numSims: number;
}

export interface StormPath {
  coords: [number, number, number][];
  color: string;
}

export function randomNormal(mean = 0, stdev = 1, random: () => number = Math.random) {
  const u = 1 - random();
  const v = random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * stdev + mean;
}

export function forecastStorm(lat: number, lng: number, { windSpeed, coriolis, noise, steps, numSims }: WeatherParameters, random: () => number = Math.random): StormPath[] {
  const paths: StormPath[] = [];
  for (let index = 0; index < numSims; index++) {
    let currentLat = lat;
    let currentLon = lng;
    const coords: [number, number, number][] = [[currentLat, currentLon, 0.01]];
    for (let day = 1; day < steps; day++) {
      const windDirection = Math.abs(currentLat) < 30 ? -1 : 1;
      const driftLon = windSpeed * windDirection;
      const driftLat = coriolis * Math.sign(currentLat) * Math.abs(Math.sin(currentLat * Math.PI / 180));
      currentLon += driftLon + randomNormal(0, noise, random);
      currentLat += driftLat + randomNormal(0, noise, random);
      currentLat = Math.max(-90, Math.min(90, currentLat));
      currentLon = ((currentLon + 180) % 360 + 360) % 360 - 180;
      coords.push([currentLat, currentLon, 0.01]);
    }
    const opacity = 0.3 + random() * 0.4;
    paths.push({ coords, color: `rgba(${200 + random() * 55}, ${50 + random() * 150}, 0, ${opacity})` });
  }
  return paths;
}
