import Head from "next/head";
import { useEffect } from "react";
import { mount } from "../client/store";
export default function Page() {
  useEffect(() => {
    void mount();
  }, []);
  return (
    <>
      <Head>
        <title>Mobi · Փորձնական խանութ</title>
        <link rel="stylesheet" href="/home.css" />
        <link rel="stylesheet" href="/shop.css" />
      </Head>
      <header>
        <a className={"logo store-logo"} href={"/store"}>
          {"mobi"}
          <i>{"."}</i>
        </a>
        <a href={"/"}>{"ImDram"}</a>
        <a href={"/business"}>{"ImDram Business ↗"}</a>
      </header>
      <main>
        <small>{"ՓՈՐՁՆԱԿԱՆ ԽԱՆՈՒԹ"}</small>
        <h1>{"Ընտրիր հեռախոսդ"}</h1>
        <p>{"Համեմատիր գները և հաշվիր՝ որքան կուտակել ամեն շաբաթ։"}</p>
        <section className={"shelf"} />
        <footer>
          {
            "Մոդելներն ու գները հորինված են։ Խնայատուփ ստեղծելով՝ ապրանք չես ամրագրում։"
          }
        </footer>
      </main>
      <dialog style={{ color: "#4a47bb" }}>
        <small>{"MOBI · ՓՈՐՁՆԱԿԱՆ ԳՆՈՒՄ"}</small>
        <h2 style={{ color: "#4a47bb" }} />
        <div className={"result"}>
          <b />
          <output />
        </div>
        <p>{"Իրական վճարում, պատվեր կամ առաքում չի կատարվում։"}</p>
        <button hidden className={"primary"}>
          {"Շարունակել փորձնական բանկում →"}
        </button>
        <p role={"alert"} />
        <a href={"/dashboard#boxes"}>{"Վերադառնալ ImDram"}</a>
      </dialog>
    </>
  );
}
