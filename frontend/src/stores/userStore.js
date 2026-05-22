import { create } from "zustand";
import { persist } from "zustand/middleware";
import { mockUser } from "../data/users";

const buildFullAddress = (address) =>
  [address.house, address.street, address.city].filter(Boolean).length
    ? [address.house, address.street, address.city].filter(Boolean).join(", ") +
      (address.pincode ? ` - ${address.pincode}` : "")
    : address.fullAddress || "";

export const useUserStore = create(
  persist(
    (set) => ({
      profile: mockUser.profile,
      addresses: mockUser.addresses,
      allergies: mockUser.allergies,
      preferences: mockUser.preferences,
      bankDetails: mockUser.bankDetails,
      updateProfile: (profile) =>
        set((state) => ({
          profile: { ...state.profile, ...profile }
        })),
      updatePreferences: (preferences) =>
        set((state) => ({
          preferences: {
            ...state.preferences,
            ...preferences,
            notifications: {
              ...state.preferences.notifications,
              ...(preferences.notifications || {})
            }
          }
        })),
      updateNotification: (key, value) =>
        set((state) => ({
          preferences: {
            ...state.preferences,
            notifications: {
              ...state.preferences.notifications,
              [key]: value
            }
          }
        })),
      addAddress: (address) =>
        set((state) => {
          const next = {
            ...address,
            id: address.id || `addr-${Date.now()}`,
            fullAddress: buildFullAddress(address),
            lat: address.lat || 12.9716,
            lng: address.lng || 77.5946
          };
          return {
            addresses: [
              ...state.addresses.map((entry) =>
                next.isDefault ? { ...entry, isDefault: false } : entry
              ),
              next
            ]
          };
        }),
      updateAddress: (id, address) =>
        set((state) => ({
          addresses: state.addresses.map((entry) => {
            if (entry.id !== id) {
              return address.isDefault ? { ...entry, isDefault: false } : entry;
            }
            return {
              ...entry,
              ...address,
              fullAddress: buildFullAddress({ ...entry, ...address })
            };
          })
        })),
      deleteAddress: (id) =>
        set((state) => {
          const addresses = state.addresses.filter((entry) => entry.id !== id);
          if (addresses.length && !addresses.some((entry) => entry.isDefault)) {
            addresses[0] = { ...addresses[0], isDefault: true };
          }
          return { addresses };
        }),
      addAllergy: (allergy) =>
        set((state) => {
          const label = allergy.trim();
          if (!label || state.allergies.some((entry) => entry.toLowerCase() === label.toLowerCase())) {
            return {};
          }
          return { allergies: [...state.allergies, label] };
        }),
      removeAllergy: (allergy) =>
        set((state) => ({
          allergies: state.allergies.filter((entry) => entry !== allergy)
        })),
      addUpiId: (upiId) =>
        set((state) => ({
          bankDetails: {
            ...state.bankDetails,
            upiIds: [...state.bankDetails.upiIds, upiId]
          }
        })),
      addCard: (card) =>
        set((state) => ({
          bankDetails: {
            ...state.bankDetails,
            cards: [...state.bankDetails.cards, { ...card, id: `card-${Date.now()}` }]
          }
        })),
      deleteCard: (id) =>
        set((state) => ({
          bankDetails: {
            ...state.bankDetails,
            cards: state.bankDetails.cards.filter((card) => card.id !== id)
          }
        }))
    }),
    {
      name: "hunger-user-store"
    }
  )
);

export const selectDefaultAddress = (state) =>
  state.addresses.find((address) => address.isDefault) || state.addresses[0];
