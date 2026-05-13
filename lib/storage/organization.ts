export interface Organization {
  id: string;
  name: string;
  industry:
    | "Finance"
    | "Healthcare"
    | "Retail"
    | "Manufacturing"
    | "Technology"
    | "Government"
    | "Education"
    | "Other";
  size: "1-50" | "51-200" | "201-1000" | "1000+";
  country: string;
  eu_member: boolean;
  dpo_name: string;
  dpo_email: string;
  ai_governance_owner: string;
  website?: string;
  created_at: string;
}

export type OrganizationDraft = Omit<
  Organization,
  "id" | "eu_member" | "created_at"
>;

export const ORGANIZATION_STORAGE_KEY = "auditai_organization";

export const INDUSTRIES: Organization["industry"][] = [
  "Finance",
  "Healthcare",
  "Retail",
  "Manufacturing",
  "Technology",
  "Government",
  "Education",
  "Other",
];

export const COMPANY_SIZES: Organization["size"][] = [
  "1-50",
  "51-200",
  "201-1000",
  "1000+",
];

export const COUNTRIES = [
  "Austria",
  "Belgium",
  "Bulgaria",
  "Croatia",
  "Cyprus",
  "Czech Republic",
  "Denmark",
  "Estonia",
  "Finland",
  "France",
  "Germany",
  "Greece",
  "Hungary",
  "Ireland",
  "Italy",
  "Latvia",
  "Lithuania",
  "Luxembourg",
  "Malta",
  "Netherlands",
  "Poland",
  "Portugal",
  "Romania",
  "Slovakia",
  "Slovenia",
  "Spain",
  "Sweden",
  "United States",
  "United Kingdom",
  "Canada",
  "Ukraine",
  "Switzerland",
  "Norway",
  "Australia",
  "Japan",
  "Singapore",
  "India",
  "Brazil",
  "South Africa",
  "United Arab Emirates",
  "Mexico",
  "South Korea",
  "New Zealand",
  "Israel",
  "Turkey",
  "Saudi Arabia",
  "Argentina",
  "Chile",
  "Colombia",
  "Indonesia",
  "Malaysia",
  "Thailand",
  "Vietnam",
  "Philippines",
  "Egypt",
  "Nigeria",
  "Kenya",
  "Morocco",
  "Other",
] as const;

const EU_MEMBER_COUNTRIES = new Set([
  "Austria",
  "Belgium",
  "Bulgaria",
  "Croatia",
  "Cyprus",
  "Czech Republic",
  "Denmark",
  "Estonia",
  "Finland",
  "France",
  "Germany",
  "Greece",
  "Hungary",
  "Ireland",
  "Italy",
  "Latvia",
  "Lithuania",
  "Luxembourg",
  "Malta",
  "Netherlands",
  "Poland",
  "Portugal",
  "Romania",
  "Slovakia",
  "Slovenia",
  "Spain",
  "Sweden",
]);

export function isEuMemberCountry(country: string) {
  return EU_MEMBER_COUNTRIES.has(country);
}

export function readOrganization() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(ORGANIZATION_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Organization) : null;
  } catch {
    return null;
  }
}

export function writeOrganization(organization: Organization) {
  if (typeof window === "undefined") {
    return organization;
  }

  window.localStorage.setItem(
    ORGANIZATION_STORAGE_KEY,
    JSON.stringify(organization),
  );
  return organization;
}

export function buildOrganization(draft: OrganizationDraft) {
  return {
    ...draft,
    id: crypto.randomUUID(),
    eu_member: isEuMemberCountry(draft.country),
    created_at: new Date().toISOString(),
  } satisfies Organization;
}

export function saveOrganizationDraft(draft: OrganizationDraft) {
  return writeOrganization(buildOrganization(draft));
}
