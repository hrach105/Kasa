import Head from "next/head";
import { useEffect } from "react";
import { mount } from "../client/bank";
export default function Page() {
  useEffect(() => {
    void mount();
  }, []);
  return (
    <>
      <Head>
        <title>Փորձնական բանկ · ImDram</title>
        <link rel="stylesheet" href="/home.css" />
        <link rel="stylesheet" href="/shop.css" />
        <link rel="stylesheet" href="/bank.css" />
      </Head>
      <main>
        <section>
          <small>{"ՓՈՐՁՆԱԿԱՆ ԲԱՆԿ"}</small>
          <h2>{"Գործարքի հաստատում"}</h2>
          <div hidden id={"info"}>
            <div className={"result"}>
              <b />
              <output />
            </div>
            <p>
              {"Սա բանկի աշխատանքի սիմուլյացիա է։ Իրական գումար չի փոխանցվի։"}
            </p>
            <button className={"primary"} id={"confirm"}>
              {"Հաստատել"}
            </button>
            <button id={"cancel"}>{"Չեղարկել"}</button>
          </div>
          <div role={"alert"} />
          <a hidden href={"/dashboard#boxes"}>
            {"Վերադառնալ ImDram"}
          </a>
        </section>
      </main>
    </>
  );
}
