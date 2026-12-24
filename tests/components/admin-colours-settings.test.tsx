import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Colour, StoreSettings } from "@/domain/types";

const mockRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    refresh: mockRefresh,
  }),
}));

const mockCreateColour = vi.fn();
const mockUpdateColour = vi.fn();
const mockDeleteColour = vi.fn();
const mockUpdateStoreSettings = vi.fn();

vi.mock("@/app/admin/actions", () => ({
  createColourAction: (input: { name: string; hex: string }) =>
    mockCreateColour(input),
  updateColourAction: (input: { id: string; name: string; hex: string }) =>
    mockUpdateColour(input),
  deleteColourAction: (input: { id: string }) => mockDeleteColour(input),
  updateStoreSettingsAction: (input: StoreSettings) =>
    mockUpdateStoreSettings(input),
}));

import { ColourManager } from "@/components/admin/colour-manager";
import { SettingsForm } from "@/components/admin/settings-form";

const INITIAL_COLOURS: Colour[] = [
  { id: "col-1", name: "Espresso", hex: "#3B2820", sortOrder: 1 },
  { id: "col-2", name: "Sand", hex: "#D8C3A5", sortOrder: 2 },
];

const INITIAL_SETTINGS: StoreSettings = {
  brandName: "Tumssoles",
  whatsappNumber: "2348012345678",
  campusTrustLine: "Crafted for Lagos campus walks",
  whatsappGreeting: "Hello Tumssoles! I'd like to inquire about:",
};

describe("ColourManager", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders initial Colours and adds a new Colour without prices", async () => {
    mockCreateColour.mockResolvedValue({
      ok: true,
      data: { id: "col-3", name: "Chestnut", hex: "#7A4928", sortOrder: 3 },
    });

    const { container } = render(<ColourManager initialColours={INITIAL_COLOURS} />);

    expect(screen.getByText("Espresso")).toBeInTheDocument();
    expect(screen.getByText("#3B2820")).toBeInTheDocument();
    expect(screen.getByText("Sand")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/colour name/i), {
      target: { value: "Chestnut" },
    });
    fireEvent.change(screen.getByLabelText(/hex code/i), {
      target: { value: "#7A4928" },
    });
    fireEvent.click(screen.getByRole("button", { name: /add colour/i }));

    await waitFor(() => {
      expect(mockCreateColour).toHaveBeenCalledWith({
        name: "Chestnut",
        hex: "#7A4928",
      });
    });

    expect(await screen.findByText("Chestnut")).toBeInTheDocument();
    expect(screen.getByText("#7A4928")).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/[₦$]|price|total/i);
  });

  it("supports inline editing of a Colour", async () => {
    mockUpdateColour.mockResolvedValue({
      ok: true,
      data: { id: "col-1", name: "Dark Espresso", hex: "#2A1B14", sortOrder: 1 },
    });

    render(<ColourManager initialColours={INITIAL_COLOURS} />);

    const espressoCard = screen.getByTestId("colour-card-col-1");
    fireEvent.click(within(espressoCard).getByRole("button", { name: /edit/i }));

    const nameInput = within(espressoCard).getByLabelText(/edit colour name/i);
    const hexInput = within(espressoCard).getByLabelText(/edit hex code/i);

    fireEvent.change(nameInput, { target: { value: "Dark Espresso" } });
    fireEvent.change(hexInput, { target: { value: "#2A1B14" } });
    fireEvent.click(within(espressoCard).getByRole("button", { name: /save/i }));

    await waitFor(() => {
      expect(mockUpdateColour).toHaveBeenCalledWith({
        id: "col-1",
        name: "Dark Espresso",
        hex: "#2A1B14",
      });
    });

    expect(await screen.findByText("Dark Espresso")).toBeInTheDocument();
    expect(screen.getByText("#2A1B14")).toBeInTheDocument();
  });

  it("displays a clear role=alert error when deleting a Colour still assigned to Slippers", async () => {
    const inUseError =
      "This Colour is still used by one or more Slippers. Remove it from those Slippers before deleting.";
    mockDeleteColour.mockResolvedValue({
      ok: false,
      error: inUseError,
    });

    render(<ColourManager initialColours={INITIAL_COLOURS} />);

    const espressoCard = screen.getByTestId("colour-card-col-1");
    fireEvent.click(within(espressoCard).getByRole("button", { name: /delete/i }));

    await waitFor(() => {
      expect(mockDeleteColour).toHaveBeenCalledWith({ id: "col-1" });
    });

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(inUseError);
    expect(screen.getByText("Espresso")).toBeInTheDocument();
  });
});

describe("SettingsForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows live normalized https://wa.me preview and invalid format hint", () => {
    const { container } = render(
      <SettingsForm initialSettings={INITIAL_SETTINGS} />
    );

    expect(screen.getByText("https://wa.me/2348012345678")).toBeInTheDocument();

    const whatsappInput = screen.getByLabelText(/whatsapp number/i);
    fireEvent.change(whatsappInput, { target: { value: "08098765432" } });

    expect(screen.getByText("https://wa.me/2348098765432")).toBeInTheDocument();

    fireEvent.change(whatsappInput, { target: { value: "abc" } });

    expect(screen.queryByText(/https:\/\/wa\.me\//)).not.toBeInTheDocument();
    expect(screen.getByText(/enter a valid/i)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/[₦$]|price|total/i);
  });

  it("submits store settings via updateStoreSettingsAction and shows feedback", async () => {
    mockUpdateStoreSettings.mockResolvedValue({
      ok: true,
      data: {
        brandName: "Tumssoles Lagos",
        whatsappNumber: "2348098765432",
        campusTrustLine: "Handcrafted in Lagos for campus walks",
        whatsappGreeting: "Hi Tumssoles, I want to inquire about:",
      },
    });

    render(<SettingsForm initialSettings={INITIAL_SETTINGS} />);

    fireEvent.change(screen.getByLabelText(/brand name/i), {
      target: { value: "Tumssoles Lagos" },
    });
    fireEvent.change(screen.getByLabelText(/whatsapp number/i), {
      target: { value: "08098765432" },
    });
    fireEvent.change(screen.getByLabelText(/campus trust line/i), {
      target: { value: "Handcrafted in Lagos for campus walks" },
    });
    fireEvent.change(screen.getByLabelText(/whatsapp greeting/i), {
      target: { value: "Hi Tumssoles, I want to inquire about:" },
    });

    fireEvent.click(screen.getByRole("button", { name: /save settings/i }));

    await waitFor(() => {
      expect(mockUpdateStoreSettings).toHaveBeenCalledWith({
        brandName: "Tumssoles Lagos",
        whatsappNumber: "08098765432",
        campusTrustLine: "Handcrafted in Lagos for campus walks",
        whatsappGreeting: "Hi Tumssoles, I want to inquire about:",
      });
    });

    expect(await screen.findByText(/settings saved/i)).toBeInTheDocument();
    expect(mockRefresh).toHaveBeenCalled();
  });
});
