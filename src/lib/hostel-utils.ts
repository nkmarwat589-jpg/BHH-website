import type {
  ElectricityBillType,
  FoodPlan,
  HostelWithRelations,
  Room,
} from "@/types/database";

export const POPULAR_BANNU_AREAS = [
  "Circular Road",
  "Ghala Mandi",
  "Railway Road",
  "Tanchi Bazaar",
  "Township",
  "University Road",
] as const;

export interface HostelStats {
  totalRooms: number;
  totalSeats: number;
  availableSeats: number;
  minRent: number;
  maxRent: number;
  seaterTypes: number[];
  hasAttachedBath: boolean;
}

export function getHostelStats(hostel: HostelWithRelations): HostelStats {
  const rooms = hostel.rooms ?? [];
  const activeRooms = rooms.filter((r) => r.status !== "maintenance");

  const totalRooms = rooms.length;
  const totalSeats = activeRooms.reduce((sum, r) => sum + (r.total_beds || 0), 0);
  const availableSeats = activeRooms.reduce(
    (sum, r) => sum + (r.status === "full" ? 0 : r.available_beds ?? Math.max(0, r.total_beds - r.occupied_beds)),
    0
  );

  const rents = rooms.map((r) => r.rent_per_seat).filter((n) => n > 0);
  const minRent = rents.length > 0 ? Math.min(...rents) : 0;
  const maxRent = rents.length > 0 ? Math.max(...rents) : 0;

  const seaterTypes = Array.from(new Set(rooms.map((r) => r.seater_type))).sort(
    (a, b) => a - b
  );

  const hasAttachedBath = rooms.some((r) => r.attached_bathroom);

  return {
    totalRooms,
    totalSeats,
    availableSeats,
    minRent,
    maxRent,
    seaterTypes,
    hasAttachedBath,
  };
}

export function formatSeaterLabel(seater: number): string {
  if (seater >= 8) return `${seater}+ Dormitory`;
  return `${seater}-Seater`;
}

export function formatElectricityBill(
  type: ElectricityBillType | undefined,
  amount: number | undefined
): string {
  if (!type || type === "included") return "Electricity bill: Included in rent";
  if (type === "extra_fixed") {
    return amount
      ? `Rs. ${amount.toLocaleString()} extra per month`
      : "Extra fixed monthly charge";
  }
  if (type === "per_unit") {
    return amount
      ? `Rs. ${amount.toLocaleString()} per unit (sub-meter)`
      : "Charged per unit (sub-meter)";
  }
  return amount
    ? `Rs. ${amount.toLocaleString()} per student`
    : "Split equally per student";
}

export function formatFoodPlan(
  plan: FoodPlan | undefined,
  monthlyCharge?: number
): string {
  if (!plan || plan === "not_available") return "Not available";
  if (plan === "included") return "Included in rent";
  return monthlyCharge
    ? `Optional extra (Rs. ${monthlyCharge.toLocaleString()}/mo)`
    : "Optional extra";
}

export function getCoverPhoto(hostel: HostelWithRelations): string {
  const photos = hostel.hostel_photos ?? [];
  const cover = photos.find((p) => p.is_cover) ?? photos[0];
  return cover?.url || "/images/samples/hostel-1-exterior.svg";
}

export function groupRoomsBySeater(rooms: Room[]) {
  const map = new Map<number, Room[]>();
  for (const room of rooms) {
    const list = map.get(room.seater_type) ?? [];
    list.push(room);
    map.set(room.seater_type, list);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a - b)
    .map(([seaterType, groupRooms]) => {
      const availableBeds = groupRooms.reduce(
        (sum, r) =>
          sum +
          (r.status === "full" || r.status === "maintenance"
            ? 0
            : r.available_beds ?? Math.max(0, r.total_beds - r.occupied_beds)),
        0
      );
      const totalBeds = groupRooms.reduce((sum, r) => sum + r.total_beds, 0);
      const minRent = Math.min(...groupRooms.map((r) => r.rent_per_seat));
      const maxRent = Math.max(...groupRooms.map((r) => r.rent_per_seat));
      const hasAttachedBath = groupRooms.some((r) => r.attached_bathroom);
      const hasSharedBath = groupRooms.some((r) => !r.attached_bathroom);

      return {
        seaterType,
        rooms: groupRooms,
        availableBeds,
        totalBeds,
        minRent,
        maxRent,
        hasAttachedBath,
        hasSharedBath,
      };
    });
}
