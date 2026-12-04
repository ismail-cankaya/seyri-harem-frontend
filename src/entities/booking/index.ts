export {
  allocateFixed,
  allocationRuleErrors,
  validateAgainstAvailability,
  validateAllocations,
  type AllocationError,
  type AllocationErrorCode,
} from './allocation'
export {
  fitsParty,
  getAvailability,
  LIMITED_THRESHOLD,
  projectAvailability,
  type AvailabilityStatus,
  type RoomAvailability,
  type TourAvailability,
} from './availability'
export {
  countGuests,
  isActiveBooking,
  seatedGuests,
  type Booking,
  type BookingContact,
  type BookingStatus,
  type ExtraSelection,
  type GuestCount,
  type RoomAllocation,
} from './model'
export { describeGuests, describeRooms } from './describe'
export { priceBooking, type PriceBreakdown, type PriceLine, type PriceLineKind } from './pricing'
export {
  generateReference,
  isValidReference,
  REFERENCE_ALPHABET,
  referenceSchema,
} from './reference'
export { canTransition, nextStatuses, statusForPaidAmount } from './status'
export { AvailabilityBadge } from './ui/AvailabilityBadge'
export {
  occupancyRate,
  roomUsage,
  seatBreakdown,
  type RoomUsage,
  type SeatBreakdown,
} from './occupancy'
export { compareUrgency, isPaymentDue } from './due'
export { usePriceLineLabel } from './ui/usePriceLineLabel'
export { clampExtras, extraMax } from './extras'
export {
  emptyGuest,
  guestSlots,
  guestsSchema,
  passportNeedsRenewal,
  reconcileGuests,
  toPassengers,
  type GuestDraft,
  type GuestSlot,
} from './guests'
export {
  fits,
  privateRoomsOf,
  setPrivateCount,
  setPrivateOccupancy,
  setSharedBeds,
  sharedBedsOf,
  type SharedGender,
} from './selection'
export {
  inventoryIssues,
  roomInUse,
  soldInventory,
  type InventoryIssue,
  type SoldInventory,
} from './inventory'
export {
  autoPlace,
  bedsUsed,
  findGuest,
  guestKey,
  moveError,
  moveGuest,
  roomingPlan,
  roomKey,
  roomOf,
  type PhysicalRoom,
  type RoomingAssignments,
  type RoomingGuest,
  type RoomingMoveError,
  type RoomingPlan,
} from './rooming'
