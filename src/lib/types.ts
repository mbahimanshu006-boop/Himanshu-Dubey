export type VehicleSize = "XS" | "S" | "M" | "L" | "XL";
export type SlotStatus = "available" | "occupied" | "reserved" | "your-slot";
export type SlotType = "standard" | "handicap" | "ev-charging";
export type Zone = "A" | "B" | "C" | "D";

export interface ParkingSlot {
  id: string;
  zone: Zone;
  floor: number;
  size: VehicleSize;
  status: SlotStatus;
  type: SlotType;
  distanceFromEntrance: number;
  distanceFromElevator: number;
  coordinate: { x: number; y: number };
}

export interface ParkingSession {
  ticketId: string;
  licensePlate: string;
  vehicleType: string;
  vehicleSize: VehicleSize;
  assignedSlot: ParkingSlot;
  entryTime: string;
  exitTime: string | null;
  totalFee: number | null;
}

export interface ParkingEvent {
  id: string;
  timestamp: Date;
  message: string;
  type: "available" | "occupied" | "exit";
}
