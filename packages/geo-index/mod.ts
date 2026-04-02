import type { Location } from "../../packages/types/mod.ts";

export interface GeoIndex {
  upsertDriver(driverId: string, lat: number, lon: number): void;
  removeDriver(driverId: string): void;
  findNearby(lat: number, lon: number, limit: number): string[];
}

const GRID_SIZE_METERS = 500;
const EARTH_RADIUS_METERS = 6371000;

function latLonToGridCell(lat: number, lon: number): string {
  const latStep = GRID_SIZE_METERS / EARTH_RADIUS_METERS * (180 / Math.PI);
  const lonStep = GRID_SIZE_METERS / (EARTH_RADIUS_METERS * Math.cos(lat * Math.PI / 180)) * (180 / Math.PI);
  
  const latCell = Math.floor(lat / latStep);
  const lonCell = Math.floor(lon / lonStep);
  
  return `${latCell}:${lonCell}`;
}

function getNeighborCells(lat: number, lon: number, radius: number): string[] {
  const cells: string[] = [];
  const latStep = GRID_SIZE_METERS / EARTH_RADIUS_METERS * (180 / Math.PI);
  const lonStep = GRID_SIZE_METERS / (EARTH_RADIUS_METERS * Math.cos(lat * Math.PI / 180)) * (180 / Math.PI);
  
  const latCell = Math.floor(lat / latStep);
  const lonCell = Math.floor(lon / lonStep);
  
  const radiusCells = Math.ceil(radius / GRID_SIZE_METERS);
  
  for (let dLat = -radiusCells; dLat <= radiusCells; dLat++) {
    for (let dLon = -radiusCells; dLon <= radiusCells; dLon++) {
      cells.push(`${latCell + dLat}:${lonCell + dLon}`);
    }
  }
  
  return cells;
}

export function createGeoIndex(): GeoIndex {
  const cellToDrivers = new Map<string, Set<string>>();
  const driverToCell = new Map<string, string>();

  return {
    upsertDriver(driverId: string, lat: number, lon: number): void {
      const existingCell = driverToCell.get(driverId);
      const newCell = latLonToGridCell(lat, lon);
      
      if (existingCell && existingCell !== newCell) {
        const drivers = cellToDrivers.get(existingCell);
        if (drivers) {
          drivers.delete(driverId);
          if (drivers.size === 0) {
            cellToDrivers.delete(existingCell);
          }
        }
      }
      
      if (!cellToDrivers.has(newCell)) {
        cellToDrivers.set(newCell, new Set());
      }
      cellToDrivers.get(newCell)!.add(driverId);
      driverToCell.set(driverId, newCell);
    },

    removeDriver(driverId: string): void {
      const cell = driverToCell.get(driverId);
      if (cell) {
        const drivers = cellToDrivers.get(cell);
        if (drivers) {
          drivers.delete(driverId);
          if (drivers.size === 0) {
            cellToDrivers.delete(cell);
          }
        }
        driverToCell.delete(driverId);
      }
    },

    findNearby(lat: number, lon: number, limit: number): string[] {
      let radius = GRID_SIZE_METERS;
      const maxRadius = GRID_SIZE_METERS * 10;
      let candidates: string[] = [];
      
      while (candidates.length < limit && radius <= maxRadius) {
        const cells = getNeighborCells(lat, lon, radius);
        candidates = [];
        
        for (const cell of cells) {
          const drivers = cellToDrivers.get(cell);
          if (drivers) {
            for (const driverId of drivers) {
              if (!candidates.includes(driverId)) {
                candidates.push(driverId);
              }
            }
          }
        }
        
        radius += GRID_SIZE_METERS;
      }
      
      return candidates.slice(0, limit);
    },
  };
}
