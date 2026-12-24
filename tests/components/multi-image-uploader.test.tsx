import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockCompressImageFile = vi.fn();
const mockIsSupabaseConfigured = vi.fn();
const mockUpload = vi.fn();
const mockGetPublicUrl = vi.fn();
const mockFrom = vi.fn(() => ({
  upload: mockUpload,
  getPublicUrl: mockGetPublicUrl,
}));
const mockCreateBrowserSupabaseClient = vi.fn(() => ({
  storage: {
    from: mockFrom,
  },
}));

vi.mock("@/lib/image-compression", () => ({
  compressImageFile: (file: File) => mockCompressImageFile(file),
}));

vi.mock("@/lib/supabase/client", () => ({
  isSupabaseConfigured: () => mockIsSupabaseConfigured(),
  createBrowserSupabaseClient: () => mockCreateBrowserSupabaseClient(),
}));

import {
  MultiImageUploader,
  type UploadedSlipperImage,
} from "@/components/admin/multi-image-uploader";

const SAMPLE_IMAGES: UploadedSlipperImage[] = [
  {
    id: "img-1",
    storagePath: "akoka-slide/photo-1.webp",
    url: "https://cdn.example.com/akoka-slide/photo-1.webp",
    isCover: true,
    sortOrder: 0,
  },
  {
    id: "img-2",
    storagePath: "akoka-slide/photo-2.webp",
    url: "https://cdn.example.com/akoka-slide/photo-2.webp",
    isCover: false,
    sortOrder: 1,
  },
  {
    id: "img-3",
    storagePath: "akoka-slide/photo-3.webp",
    url: "https://cdn.example.com/akoka-slide/photo-3.webp",
    isCover: false,
    sortOrder: 2,
  },
];

describe("MultiImageUploader", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsSupabaseConfigured.mockReturnValue(true);
    mockCompressImageFile.mockImplementation(async (file: File) => file);
    mockUpload.mockResolvedValue({ data: { path: "uploaded/path.webp" }, error: null });
    mockGetPublicUrl.mockImplementation((path: string) => ({
      data: { publicUrl: `https://cdn.example.com/${path}` },
    }));
  });

  it("renders ordered image cards with Cover badge and boundary-disabled reorder buttons", () => {
    const onChange = vi.fn();
    const outOfOrder = [SAMPLE_IMAGES[2], SAMPLE_IMAGES[0], SAMPLE_IMAGES[1]];

    render(<MultiImageUploader images={outOfOrder} onChange={onChange} />);

    const cards = screen.getAllByTestId("uploaded-image-card");
    expect(cards).toHaveLength(3);

    expect(within(cards[0]).getByText("Cover")).toBeInTheDocument();
    expect(within(cards[0]).getByRole("button", { name: "Move Up" })).toBeDisabled();
    expect(within(cards[0]).getByRole("button", { name: "Move Down" })).toBeEnabled();

    expect(within(cards[1]).queryByText("Cover")).not.toBeInTheDocument();
    expect(within(cards[1]).getByRole("button", { name: "Set Cover" })).toBeEnabled();

    expect(within(cards[2]).getByRole("button", { name: "Move Up" })).toBeEnabled();
    expect(within(cards[2]).getByRole("button", { name: "Move Down" })).toBeDisabled();
  });

  it("sets clicked image as Cover and clears isCover on all other images", () => {
    const onChange = vi.fn();

    render(<MultiImageUploader images={SAMPLE_IMAGES} onChange={onChange} />);

    const cards = screen.getAllByTestId("uploaded-image-card");
    fireEvent.click(within(cards[1]).getByRole("button", { name: "Set Cover" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    const updated = onChange.mock.calls[0][0] as UploadedSlipperImage[];
    expect(updated.map((img) => ({ id: img.id, isCover: img.isCover }))).toEqual([
      { id: "img-1", isCover: false },
      { id: "img-2", isCover: true },
      { id: "img-3", isCover: false },
    ]);
  });

  it("reorders images up and down and updates sortOrder sequentially 0..n-1", () => {
    const onChange = vi.fn();

    render(<MultiImageUploader images={SAMPLE_IMAGES} onChange={onChange} />);

    const cards = screen.getAllByTestId("uploaded-image-card");
    // Move second image up -> becomes first
    fireEvent.click(within(cards[1]).getByRole("button", { name: "Move Up" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    const movedUp = onChange.mock.calls[0][0] as UploadedSlipperImage[];
    expect(movedUp.map((img) => ({ id: img.id, sortOrder: img.sortOrder }))).toEqual([
      { id: "img-2", sortOrder: 0 },
      { id: "img-1", sortOrder: 1 },
      { id: "img-3", sortOrder: 2 },
    ]);

    // Move second image down -> becomes third
    fireEvent.click(within(cards[1]).getByRole("button", { name: "Move Down" }));
    expect(onChange).toHaveBeenCalledTimes(2);
    const movedDown = onChange.mock.calls[1][0] as UploadedSlipperImage[];
    expect(movedDown.map((img) => ({ id: img.id, sortOrder: img.sortOrder }))).toEqual([
      { id: "img-1", sortOrder: 0 },
      { id: "img-3", sortOrder: 1 },
      { id: "img-2", sortOrder: 2 },
    ]);
  });

  it("automatically promotes the next ordered image to Cover when deleting the current cover image", () => {
    const onChange = vi.fn();

    render(<MultiImageUploader images={SAMPLE_IMAGES} onChange={onChange} />);

    const cards = screen.getAllByTestId("uploaded-image-card");
    fireEvent.click(within(cards[0]).getByRole("button", { name: "Remove" }));

    expect(onChange).toHaveBeenCalledTimes(1);
    const afterRemove = onChange.mock.calls[0][0] as UploadedSlipperImage[];
    expect(afterRemove).toHaveLength(2);
    expect(afterRemove.map((img) => ({ id: img.id, isCover: img.isCover, sortOrder: img.sortOrder }))).toEqual([
      { id: "img-2", isCover: true, sortOrder: 0 },
      { id: "img-3", isCover: false, sortOrder: 1 },
    ]);
  });

  it("compresses selected files, uploads to slipper-images bucket, and appends UploadedSlipperImage items", async () => {
    const onChange = vi.fn();

    render(
      <MultiImageUploader
        images={[]}
        onChange={onChange}
        folderSlug="akoka-slide"
      />
    );

    const fileInput = screen.getByLabelText(/upload photos/i) as HTMLInputElement;
    expect(fileInput).toHaveAttribute("type", "file");
    expect(fileInput).toHaveAttribute("accept", "image/webp,image/jpeg,image/png");
    expect(fileInput).toHaveAttribute("multiple");

    const rawFile1 = new File(["raw-1"], "front.png", { type: "image/png" });
    const rawFile2 = new File(["raw-2"], "side.png", { type: "image/png" });
    const compressed1 = new File(["comp-1"], "front.webp", { type: "image/webp" });
    const compressed2 = new File(["comp-2"], "side.webp", { type: "image/webp" });

    mockCompressImageFile
      .mockResolvedValueOnce(compressed1)
      .mockResolvedValueOnce(compressed2);

    fireEvent.change(fileInput, {
      target: { files: [rawFile1, rawFile2] },
    });

    await waitFor(() => {
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    expect(mockCompressImageFile).toHaveBeenCalledTimes(2);
    expect(mockFrom).toHaveBeenCalledWith("slipper-images");
    expect(mockUpload).toHaveBeenCalledTimes(2);
    expect(mockUpload.mock.calls[0][0]).toMatch(/^akoka-slide\/.*\.webp$/);
    expect(mockUpload.mock.calls[0][1]).toBe(compressed1);
    expect(mockUpload.mock.calls[0][2]).toEqual({
      upsert: false,
      contentType: "image/webp",
    });

    const added = onChange.mock.calls[0][0] as UploadedSlipperImage[];
    expect(added).toHaveLength(2);
    expect(added[0].isCover).toBe(true);
    expect(added[0].sortOrder).toBe(0);
    expect(added[1].isCover).toBe(false);
    expect(added[1].sortOrder).toBe(1);
    expect(added[0].url).toMatch(/^https:\/\/cdn\.example\.com\/akoka-slide\//);
  });

  it("shows a clear message without crashing when Supabase is not configured", () => {
    mockIsSupabaseConfigured.mockReturnValue(false);
    const onChange = vi.fn();

    render(<MultiImageUploader images={[]} onChange={onChange} />);

    expect(
      screen.getByText(/supabase storage is not configured/i)
    ).toBeInTheDocument();
  });

  it("shows an error banner when a file upload fails", async () => {
    mockUpload.mockResolvedValueOnce({
      data: null,
      error: { message: "Bucket upload failed" },
    });
    const onChange = vi.fn();

    render(<MultiImageUploader images={[]} onChange={onChange} />);

    const fileInput = screen.getByLabelText(/upload photos/i);
    const file = new File(["img"], "broken.png", { type: "image/png" });
    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/bucket upload failed/i);
    });
    expect(onChange).not.toHaveBeenCalled();
  });
});
