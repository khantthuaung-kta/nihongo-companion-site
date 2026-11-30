import {fireEvent,render,screen} from "@testing-library/react";
import {describe,expect,it,vi} from "vitest";
import LandingPage from "./LandingPage";
describe("LandingPage",()=>{
  it("shows and saves dictionary entries without calling the translator", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({
        words: [{ reading: { kanji: "猫", kana: "ねこ" }, senses: [{ glosses: ["cat"] }] }],
        kanji: [],
      }));
    try {
      render(<LandingPage />);
      fireEvent.change(screen.getByLabelText("ဂျပန်စကားလုံး ရှာပါ"), { target: { value: "猫" } });
      fireEvent.click(screen.getByRole("button", { name: "ရှာမယ်" }));
      expect(await screen.findByText("cat")).toBeInTheDocument();
      expect(fetchMock).toHaveBeenCalledTimes(1);
      fireEvent.click(screen.getByRole("button", { name: "သိမ်းမယ်" }));
      fireEvent.click(screen.getByRole("button", { name: "အဖြေပြပါ" }));
      expect(screen.getByText(/· cat/)).toBeInTheDocument();
    } finally {
      fetchMock.mockRestore();
    }
  });
  it("clears stale Kana Quiz feedback when the answer is edited", () => {
    render(<LandingPage />);
    fireEvent.click(screen.getByRole("button", { name: /学習/ }));
    const answer = screen.getByLabelText("Romaji ဖတ်ပုံ");
    const check = screen.getByRole("button", { name: "အဖြေစစ်မယ်" });

    fireEvent.change(answer, { target: { value: "i" } });
    fireEvent.click(check);
    expect(screen.getByText("အဖြေမှန်က a ပါ။")).toBeInTheDocument();

    fireEvent.change(answer, { target: { value: "a" } });
    expect(screen.queryByText("အဖြေမှန်က a ပါ။")).not.toBeInTheDocument();
    fireEvent.click(check);
    expect(screen.getByText("မှန်ပါတယ်။")).toBeInTheDocument();
  });
  it("switches the interface language",()=>{render(<LandingPage/>);fireEvent.change(screen.getByRole("combobox",{name:"Language"}),{target:{value:"en"}});expect(screen.getByRole("heading",{name:"Japanese dictionary & Burmese translation"})).toBeInTheDocument();});
});
