import Head from "next/head";
import { useEffect } from "react";
import { mount } from "../client/plan";
export default function Page() {
  useEffect(() => {
    void mount();
  }, []);
  return (
    <>
      <Head>
        <title>ImDram · Հաշվիչ</title>
        <link rel="stylesheet" href="/home.css" />
        <link rel="stylesheet" href="/shop.css" />
      </Head>
      <main className={"plan"}>
        <button id={"close"} aria-label={"Փակել"}>
          {"×"}
        </button>
        <small>{"ImDram · MOBI"}</small>
        <h2>{"Բեռնվում է…"}</h2>
        <b />
        <form hidden>
          <label>
            {"Կուտակման ժամկետ"}
            <select defaultValue="6">
              <option value={"1"}>{"1 ամիս"}</option>
              <option value={"3"}>{"3 ամիս"}</option>
              <option value={"6"}>{"6 ամիս"}</option>
              <option value={"12"}>{"1 տարի"}</option>
            </select>
          </label>
          <div className={"result"}>
            {"Շաբաթական մոտ "}
            <output />
          </div>
          <a target={"_top"} className={"primary"}>
            {"Շարունակել ImDram-ում →"}
          </a>
          <p>{"Փորձնական գին։ Իրական վճարում չի կատարվում։"}</p>
        </form>
      </main>
    </>
  );
}
