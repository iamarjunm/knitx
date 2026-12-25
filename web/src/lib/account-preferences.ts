export interface AccountPreferences {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  preferredSize: string;
}

const DEFAULT_PREFERENCES: AccountPreferences = {
  fullName: "",
  phone: "",
  address: "",
  city: "",
  pincode: "",
  preferredSize: "M",
};

function getStorageKey(uid: string): string {
  return `knitx_account_prefs_v1_${uid}`;
}

export function readAccountPreferences(uid: string): AccountPreferences {
  if (typeof window === "undefined" || !uid) {
    return DEFAULT_PREFERENCES;
  }
  try {
    const raw = window.localStorage.getItem(getStorageKey(uid));
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<AccountPreferences>;
    return {
      fullName: typeof parsed.fullName === "string" ? parsed.fullName : "",
      phone: typeof parsed.phone === "string" ? parsed.phone : "",
      address: typeof parsed.address === "string" ? parsed.address : "",
      city: typeof parsed.city === "string" ? parsed.city : "",
      pincode: typeof parsed.pincode === "string" ? parsed.pincode : "",
      preferredSize:
        typeof parsed.preferredSize === "string" && parsed.preferredSize
          ? parsed.preferredSize
          : "M",
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function writeAccountPreferences(
  uid: string,
  prefs: AccountPreferences
): void {
  if (typeof window === "undefined" || !uid) return;
  try {
    window.localStorage.setItem(getStorageKey(uid), JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}
