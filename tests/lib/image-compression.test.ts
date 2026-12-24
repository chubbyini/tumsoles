import { afterEach, describe, expect, it, vi } from "vitest";
import {
  calculateScaledDimensions,
  compressImageFile,
} from "@/lib/image-compression";

describe("calculateScaledDimensions", () => {
  it("scales down landscape dimensions while preserving aspect ratio", () => {
    expect(calculateScaledDimensions(4000, 3000, 1600)).toEqual({
      width: 1600,
      height: 1200,
    });
  });

  it("scales down portrait dimensions while preserving aspect ratio", () => {
    expect(calculateScaledDimensions(2400, 3200, 1600)).toEqual({
      width: 1200,
      height: 1600,
    });
  });

  it("scales down square dimensions to maxDimension", () => {
    expect(calculateScaledDimensions(2400, 2400, 1600)).toEqual({
      width: 1600,
      height: 1600,
    });
  });

  it("never upscales when both dimensions are less than or equal to maxDimension", () => {
    expect(calculateScaledDimensions(800, 600, 1600)).toEqual({
      width: 800,
      height: 600,
    });
    expect(calculateScaledDimensions(1600, 1200, 1600)).toEqual({
      width: 1600,
      height: 1200,
    });
  });

  it("rounds scaled dimensions to positive integers", () => {
    expect(calculateScaledDimensions(1000, 333, 500)).toEqual({
      width: 500,
      height: 167,
    });
    expect(calculateScaledDimensions(5000, 1, 1600)).toEqual({
      width: 1600,
      height: 1,
    });
  });
});

describe("compressImageFile", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("returns the original file unchanged for non-image files", async () => {
    const textFile = new File(["hello"], "notes.txt", { type: "text/plain" });

    const result = await compressImageFile(textFile);

    expect(result).toBe(textFile);
  });

  it("returns the original file safely in jsdom when createImageBitmap is unavailable", async () => {
    vi.stubGlobal("createImageBitmap", undefined);
    const imageFile = new File(["img-bytes"], "slipper.jpg", {
      type: "image/jpeg",
    });

    const result = await compressImageFile(imageFile);

    expect(result).toBe(imageFile);
  });

  it("returns the original file safely when document is unavailable", async () => {
    vi.stubGlobal("document", undefined);
    const imageFile = new File(["img-bytes"], "slipper.png", {
      type: "image/png",
    });

    const result = await compressImageFile(imageFile);

    expect(result).toBe(imageFile);
  });

  it("returns the original file safely when canvas 2d context is unavailable", async () => {
    const close = vi.fn();
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn().mockResolvedValue({ width: 3200, height: 2400, close })
    );
    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tagName: string) => {
      if (tagName === "canvas") {
        return {
          width: 0,
          height: 0,
          getContext: () => null,
        } as unknown as HTMLCanvasElement;
      }
      return originalCreateElement(tagName);
    }) as typeof document.createElement);

    const imageFile = new File(["img-bytes"], "slipper.jpg", {
      type: "image/jpeg",
    });

    const result = await compressImageFile(imageFile);

    expect(result).toBe(imageFile);
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("compresses an image to WebP using scaled dimensions and default quality 0.82", async () => {
    const close = vi.fn();
    const drawImage = vi.fn();
    const bitmap = { width: 3200, height: 1600, close };
    vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue(bitmap));

    const toBlob = vi.fn((callback: BlobCallback, type?: string) => {
      callback(new Blob(["webp-data"], { type: type ?? "image/webp" }));
    });
    const canvasMock = {
      width: 0,
      height: 0,
      getContext: vi.fn().mockReturnValue({ drawImage }),
      toBlob,
    } as unknown as HTMLCanvasElement;

    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tagName: string) => {
      if (tagName === "canvas") {
        return canvasMock;
      }
      return originalCreateElement(tagName);
    }) as typeof document.createElement);

    const imageFile = new File(["raw-photo"], "lagos-slide.png", {
      type: "image/png",
      lastModified: 1700000000000,
    });

    const result = await compressImageFile(imageFile);

    expect(canvasMock.width).toBe(1600);
    expect(canvasMock.height).toBe(800);
    expect(drawImage).toHaveBeenCalledWith(bitmap, 0, 0, 1600, 800);
    expect(toBlob).toHaveBeenCalledWith(
      expect.any(Function),
      "image/webp",
      0.82
    );
    expect(result).not.toBe(imageFile);
    expect(result.name).toBe("lagos-slide.webp");
    expect(result.type).toBe("image/webp");
    expect(result.lastModified).toBe(1700000000000);
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("falls back to image/jpeg when image/webp is unsupported", async () => {
    const close = vi.fn();
    const drawImage = vi.fn();
    const bitmap = { width: 1200, height: 2400, close };
    vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue(bitmap));

    const toBlob = vi.fn((callback: BlobCallback, type?: string) => {
      if (type === "image/webp") {
        callback(null);
        return;
      }
      callback(new Blob(["jpeg-data"], { type: "image/jpeg" }));
    });
    const canvasMock = {
      width: 0,
      height: 0,
      getContext: vi.fn().mockReturnValue({ drawImage }),
      toBlob,
    } as unknown as HTMLCanvasElement;

    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tagName: string) => {
      if (tagName === "canvas") {
        return canvasMock;
      }
      return originalCreateElement(tagName);
    }) as typeof document.createElement);

    const imageFile = new File(["raw-photo"], "palm-sandal.png", {
      type: "image/png",
    });

    const result = await compressImageFile(imageFile, {
      maxDimension: 1200,
      quality: 0.75,
    });

    expect(canvasMock.width).toBe(600);
    expect(canvasMock.height).toBe(1200);
    expect(toBlob).toHaveBeenNthCalledWith(
      1,
      expect.any(Function),
      "image/webp",
      0.75
    );
    expect(toBlob).toHaveBeenNthCalledWith(
      2,
      expect.any(Function),
      "image/jpeg",
      0.75
    );
    expect(result.name).toBe("palm-sandal.jpg");
    expect(result.type).toBe("image/jpeg");
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("returns original file safely if createImageBitmap rejects", async () => {
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn().mockRejectedValue(new Error("decode failed"))
    );

    const imageFile = new File(["corrupt"], "corrupt.jpg", {
      type: "image/jpeg",
    });

    const result = await compressImageFile(imageFile);

    expect(result).toBe(imageFile);
  });

  it("returns original file safely when both webp and jpeg toBlob return null", async () => {
    const close = vi.fn();
    const drawImage = vi.fn();
    const bitmap = { width: 2000, height: 1000, close };
    vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue(bitmap));

    const toBlob = vi.fn((callback: BlobCallback) => {
      callback(null);
    });
    const canvasMock = {
      width: 0,
      height: 0,
      getContext: vi.fn().mockReturnValue({ drawImage }),
      toBlob,
    } as unknown as HTMLCanvasElement;

    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation(((tagName: string) => {
      if (tagName === "canvas") {
        return canvasMock;
      }
      return originalCreateElement(tagName);
    }) as typeof document.createElement);

    const imageFile = new File(["raw-photo"], "slipper.png", {
      type: "image/png",
    });

    const result = await compressImageFile(imageFile);

    expect(result).toBe(imageFile);
    expect(close).toHaveBeenCalledTimes(1);
  });
});
