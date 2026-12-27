import Head from "next/head";
import { useEffect } from "react";
import { mount } from "../client/business";
export default function Page() {
  useEffect(() => {
    void mount();
  }, []);
  return (
    <>
      <Head>
        <title>ImDram Business · Mobi</title>
        <link rel="stylesheet" href="/home.css" />
        <link rel="stylesheet" href="/shop.css" />
      </Head>
      <header>
        <a className={"logo"} href={"/"}>
          {"ImDram"}
        </a>
        <a href={"/store"}>{"Mobi խանութ ↗"}</a>
      </header>
      <main>
        <small>{"ImDram BUSINESS　 /　 MOBI"}</small>
        <h1>{"Կուտակման փուլեր"}</h1>
        <p>
          {
            "Ցուցադրական օրինակ՝ հորինված տվյալներով։ Հաճախորդների հաշիվներին կապ չկա։"
          }
        </p>
        <div className={"panels"}>
          <section>
            <label>
              {"Հեռախոս"}
              <select id={"model"} />
            </label>
            <h3 id={"count"} />
            <div id={"bars"} />
            <p>
              {
                "Յուրաքանչյուր խումբ ցույց է տալիս, թե գնորդները գնի որ մասն են արդեն կուտակել։"
              }
            </p>
          </section>
          <section>
            <small>{"ԱՌԱՋԱՐԿԻ ՆԱԽԱԴԻՏՈՒՄ"}</small>
            <h3>{"Փորձարկիր զեղչը"}</h3>
            <label>
              {"Զեղչ"}
              <select id={"discount"} defaultValue="10%">
                <option>{"5%"}</option>
                <option>{"10%"}</option>
                <option>{"15%"}</option>
                <option>{"20%"}</option>
                <option>{"25%"}</option>
              </select>
            </label>
            <div className={"result"} aria-live={"polite"}>
              <s />
              <output />
              <div id={"reach"} />
            </div>
            <p>
              {
                "Հաշվում ենք՝ քանի գնորդ արդեն կկարողանար գնել զեղչված գնով։ Որևէ մեկին հաղորդագրություն չի ուղարկվում։"
              }
            </p>
          </section>
        </div>
        <details>
          <summary>{"Ինչպե՞ս ավելացնել կոճակը խանութում"}</summary>
          <p>
            {
              "Տեղական փորձարկման համար տեղադրիր այս կոդը ընտրված ապրանքի էջում։ ImDram-ի սերվերը պետք է աշխատի նույն համակարգչում։"
            }
          </p>
          <pre />
          <button className={"primary"} id={"copy"}>
            {"Պատճենել կոդը"}
          </button>
        </details>
        <footer>
          {"Կուտակման ավարտը դեռ չի նշանակում, որ գնում է կատարվել։"}
        </footer>
      </main>
    </>
  );
}
