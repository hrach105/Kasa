import Head from "next/head";
import { useEffect } from "react";
import { mount } from "../client/dashboard";
export default function Page() {
  useEffect(() => {
    void mount();
  }, []);
  return (
    <>
      <Head>
        <title>ImDram — Իմ դրամը։ Իմ նպատակները։</title>
        <link rel="stylesheet" href="/style.css" />
      </Head>
      <div id={"app"}>
        <aside className={"sidebar"} id={"sidebar"}>
          <a className={"brand"} href={"/"}>
            <span>
              {"ImDram"}
              <span className={"brand-sub"} />
            </span>
          </a>
          <div className={"menu-label"}>{"ՀԻՄՆԱԿԱՆ"}</div>
          <nav id={"main-nav"} />
          <div className={"sidebar-foot"}>
            <div className={"demo-label"}>
              <span className={"demo-dot"} />
              {" Փորձնական միջավայր"}
            </div>
            <div className={"sidebar-note"}>
              {"Բոլոր գործարքները վիրտուալ են։"}
            </div>
            <div className={"user"}>
              <div className={"avatar"} />
              <div>
                <strong />
                <small>{"Փորձնական հաշիվ"}</small>
              </div>
            </div>
          </div>
        </aside>
        <main className={"main"}>
          <header className={"topbar"}>
            <div className={"top-title"}>
              <button
                id={"menu-toggle"}
                className={"icon-btn mobile"}
                aria-label={"Բացել մենյուն"}
              >
                {"☰"}
              </button>
              <span id={"top-page"}>{"Գլխավոր"}</span>
            </div>
            <div className={"top-actions"}>
              <span id={"demo-today"} className={"today"} />
              <button
                className={"icon-btn"}
                id={"settings-shortcut"}
                aria-label={"Կարգավորումներ"}
              >
                {"⚙"}
              </button>
              <button id={"logout"} className={"link-btn"}>
                {"Ելք"}
              </button>
            </div>
          </header>
          <div id={"content"} className={"content"}>
            <p className={"loading"}>{"Բեռնվում է…"}</p>
          </div>
        </main>
      </div>
      <div id={"toast"} role={"status"} aria-live={"polite"} />
      <dialog id={"dialog"} />
    </>
  );
}
