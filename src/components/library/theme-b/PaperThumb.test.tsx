/**
 * PaperThumb 的回退行为：没有 PDF、或环境不支持懒加载（单元测试的 jsdom 没有
 * IntersectionObserver）时保持占位，且不发起任何读取。
 * 真实渲染路径（pdf.js）不在这里验证。
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PaperThumb } from "../PaperThumb";

afterEach(cleanup);

describe("PaperThumb", () => {
  it("不传论文时渲染占位", () => {
    const { container } = render(<PaperThumb />);
    expect(container.querySelector(".paper-thumb.is-missing")).toBeTruthy();
  });

  it("没有 PDF 时渲染占位", () => {
    const { container } = render(<PaperThumb paper={{ id: "p1", pdf_path: "  " }} />);
    expect(container.querySelector(".paper-thumb.is-missing")).toBeTruthy();
  });

  it("有 PDF 但没有 IntersectionObserver 时保持占位，不读取文件", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { container } = render(<PaperThumb paper={{ id: "p1", pdf_path: "/p1.pdf" }} />);
    expect(container.querySelector(".paper-thumb.is-missing")).toBeTruthy();
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
