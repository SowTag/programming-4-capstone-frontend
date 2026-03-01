import type { Waypoint } from "./waypoints";

export type MapList = {
    id: string;
    name: string;
    width: number;
    height: number;
}

export type MapFull = {
    id: string;
    name: string;
    dimensions: {
        width: number;
        height: number;
    };
    obstacles: string; // base64
    waypoints: Waypoint[];
    updatedAt: Date;
    version: number;
}