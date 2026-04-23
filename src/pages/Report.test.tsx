import { act } from "react";
import { fireEvent, screen, waitFor } from "@testing-library/dom";
import { render } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import Report from "./Report";
import { LanguageProvider } from "@/contexts/LanguageContext";
import type { IncidentFormField } from "@/hooks/useIncidentForm";

const regionField: IncidentFormField = {
  id: "region-field",
  field_type: "select",
  label: "Region",
  label_so: "Gobol",
  placeholder: "Select region",
  placeholder_so: "Dooro gobol",
  is_required: true,
  is_active: true,
  sort_order: 1,
  options: [],
  validation: {},
  settings: {},
  is_system_field: true,
  system_field_key: "region",
  created_at: "2026-04-23T00:00:00.000Z",
  updated_at: "2026-04-23T00:00:00.000Z",
};

vi.mock("@/components/layout/Layout", () => ({
  Layout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/components/shared/HeroSection", () => ({
  HeroSection: ({ children }: { children: React.ReactNode }) => <section>{children}</section>,
}));

vi.mock("@/components/sections", () => ({
  SectionRenderer: () => null,
}));

vi.mock("@/components/report/StepProgress", () => ({
  StepProgress: () => null,
}));

vi.mock("@/components/ui/skeleton", () => ({
  Skeleton: () => <div data-testid="skeleton" />,
}));

vi.mock("@/hooks/useSiteSettings", () => ({
  useReportPageSettings: () => ({ data: null }),
}));

vi.mock("@/hooks/useSystemPageSections", () => ({
  SYSTEM_PAGE_SLUGS: { report: "report" },
  useSystemPageSections: () => ({ data: [] }),
}));

vi.mock("@/hooks/useIncidentForm", () => ({
  useActiveFormFields: () => ({ data: [regionField], isLoading: false }),
  useSaveFormResponses: () => ({ mutateAsync: vi.fn() }),
}));

describe("Report region searchable dropdown", () => {
  beforeEach(() => {
    localStorage.setItem("doorasho-kaab-language", "en");
  });

  it("opens the Region dropdown and filters options through the search input", async () => {
    render(
      <LanguageProvider>
        <Report />
      </LanguageProvider>,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("combobox"));
    });

    const searchInput = await screen.findByPlaceholderText(/search options/i);
    expect(searchInput).toBeInTheDocument();

    await act(async () => {
      fireEvent.input(searchInput, { target: { value: "Bari" } });
    });

    await waitFor(() => {
      expect(screen.getByText("Bari")).toBeInTheDocument();
      expect(screen.queryByText("Awdal")).not.toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByText("Bari"));
    });

    await waitFor(() => {
      expect(screen.getByRole("combobox")).toHaveTextContent("Bari");
    });
  });
});