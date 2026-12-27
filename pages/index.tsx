import Head from "next/head";
import { useEffect } from "react";
import { mount } from "../client/index";
export default function Page() {
  useEffect(() => {
    void mount();
  }, []);
  return (
    <>
      <Head>
        <title>ImDram — Իմ դրամը։ Իմ նպատակները։</title>
        <link rel="stylesheet" href="/home.css" />
      </Head>
      <header>
        <a className={"logo"} href={"/"}>
          {"ImDram"}
        </a>
        <nav>
          <a href={"#goals"}>{"Նպատակներ"}</a>
          <a href={"#steps"}>{"Ինչպե՞ս է աշխատում"}</a>
          <a href={"#partners"}>{"Գործընկերներ"}</a>
          <a href={"#faq"}>{"Հարցեր"}</a>
        </nav>
        <div id={"account"}>
          <button id={"login"}>{"Մուտք"}</button>
          <button className={"primary"} id={"register"}>
            {"Գրանցվել"}
          </button>
        </div>
      </header>
      <main>
        <section className={"hero"}>
          <div className={"intro"}>
            <small>{"ԿՈՒՏԱԿՈՒՄՆԵՐԻ ՀԱՐԹԱԿ"}</small>
            <h1>
              {"Իմ դրամը։"}
              <br />
              <em>{"Իմ նպատակները։"}</em>
            </h1>
            <p>
              {
                "Ստեղծիր թվային խնայատուփ ու շաբաթ առ շաբաթ կուտակիր քո նպատակի համար։"
              }
            </p>
            <div className={"projection"}>
              <svg viewBox={"0 0 130 150"} aria-hidden={"true"}>
                <defs>
                  <linearGradient id={"glass"} x2={"1"} y2={".4"}>
                    <stop stop-color={"#e7fffa"} stop-opacity={".34"} />
                    <stop
                      offset={".34"}
                      stop-color={"#a5efed"}
                      stop-opacity={".05"}
                    />
                    <stop
                      offset={".85"}
                      stop-color={"#99eee9"}
                      stop-opacity={".22"}
                    />
                    <stop
                      offset={"1"}
                      stop-color={"#e3fffa"}
                      stop-opacity={".45"}
                    />
                  </linearGradient>
                  <linearGradient id={"gold"}>
                    <stop stop-color={"#b17432"} />
                    <stop offset={".25"} stop-color={"#ffde94"} />
                    <stop offset={".7"} stop-color={"#d19748"} />
                    <stop offset={"1"} stop-color={"#ffe1a2"} />
                  </linearGradient>
                  <g id={"coin"}>
                    <rect
                      width={"37"}
                      height={"10"}
                      rx={"5"}
                      fill={"url(#gold)"}
                      stroke={"#97622b"}
                    />
                    <ellipse
                      cx={"18.5"}
                      cy={"3"}
                      rx={"17"}
                      ry={"3"}
                      fill={"#ffe0a1"}
                    />
                  </g>
                </defs>
                <ellipse
                  cx={"65"}
                  cy={"140"}
                  rx={"59"}
                  ry={"6"}
                  fill={"#04162d"}
                  opacity={".5"}
                />
                <rect
                  x={"12"}
                  y={"50"}
                  width={"106"}
                  height={"88"}
                  rx={"19"}
                  fill={"#0b2338"}
                />
                <g id={"coins"} />
                <rect
                  x={"12"}
                  y={"50"}
                  width={"106"}
                  height={"88"}
                  rx={"19"}
                  fill={"url(#glass)"}
                  stroke={"#b5e6e8"}
                  strokeWidth={"1.5"}
                />
                <path
                  d={"M22 90V71Q22 61 32 61"}
                  fill={"none"}
                  stroke={"white"}
                  opacity={".6"}
                  strokeWidth={"3"}
                  strokeLinecap={"round"}
                />
                <rect
                  x={"35"}
                  y={"54"}
                  width={"60"}
                  height={"5"}
                  rx={"3"}
                  fill={"#05172c"}
                />
                <g transform={"rotate(15 65 25)"}>
                  <circle cx={"65"} cy={"25"} r={"22"} fill={"url(#gold)"} />
                  <circle
                    cx={"65"}
                    cy={"25"}
                    r={"18"}
                    fill={"#ffdb91"}
                    stroke={"#c69049"}
                  />
                  <text
                    x={"65"}
                    y={"33"}
                    fill={"#835020"}
                    font-size={"22"}
                    font-weight={"bold"}
                    text-anchor={"middle"}
                  >
                    {"֏"}
                  </text>
                </g>
              </svg>
              <div>
                <label htmlFor={"week"} id={"when"} />
                <div className={"saved"}>
                  <strong id={"projected"} />
                  <span id={"goal"} />
                </div>
                <input
                  id={"week"}
                  type={"range"}
                  min={"0"}
                  max={"26"}
                  defaultValue={"13"}
                  aria-label={"Կուտակման շաբաթ"}
                />
                <div className={"caption"}>
                  {"Տեղաշարժիր՝ կուտակման ընթացքը տեսնելու համար"}
                </div>
              </div>
            </div>
            <a id={"start"} href={"/store"}>
              {"Ընտրել ապրանք "}
              <span>{"↗"}</span>
            </a>
          </div>
          <form id={"calc"}>
            <h2>{"Կուտակման հաշվիչ"}</h2>
            <label>
              {"Նպատակային գումար"}
              <div className={"currency"}>
                <input
                  name={"amount"}
                  type={"number"}
                  required
                  min={"1"}
                  max={"100000000"}
                  defaultValue={"300000"}
                />
                <b>{"֏"}</b>
              </div>
            </label>
            <fieldset>
              <legend>{"Ժամկետ"}</legend>
              <div className={"terms"}>
                <label>
                  <input type={"radio"} name={"term"} value={"1"} />
                  <span>{"1 ամիս"}</span>
                </label>
                <label>
                  <input type={"radio"} name={"term"} value={"3"} />
                  <span>{"3 ամիս"}</span>
                </label>
                <label>
                  <input
                    type={"radio"}
                    name={"term"}
                    value={"6"}
                    defaultChecked
                  />
                  <span>{"6 ամիս"}</span>
                </label>
                <label>
                  <input type={"radio"} name={"term"} value={"12"} />
                  <span>{"12 ամիս"}</span>
                </label>
              </div>
            </fieldset>
            <div className={"estimate"}>
              {"Շաբաթական մոտ"}
              <output aria-live={"polite"} />
            </div>
            <button className={"primary"}>
              {"Ստեղծել խնայատուփ "}
              <span>{"→"}</span>
            </button>
          </form>
        </section>
        <section id={"goals"}>
          <h2>{"Ինչի՞ համար ես կուտակում"}</h2>
          <p>{"Ընտրիր օրինակներից մեկը և հարմարեցրու գումարն ու ժամկետը։"}</p>
          <div className={"choices"}>
            <button data-sum={"350000"} data-months={"6"}>
              <svg viewBox={"0 0 300 145"}>
                <circle cx={"150"} cy={"86"} r={"68"} fill={"#bfc6ee"} />
                <g transform={"rotate(-14 143 80)"}>
                  <rect
                    x={"97"}
                    y={"19"}
                    width={"68"}
                    height={"130"}
                    rx={"13"}
                    fill={"#777fad"}
                  />
                  <g fill={"#242641"} stroke={"#aeb7ed"} strokeWidth={"2"}>
                    <circle cx={"112"} cy={"34"} r={"8"} />
                    <circle cx={"112"} cy={"52"} r={"8"} />
                    <circle cx={"129"} cy={"43"} r={"8"} />
                  </g>
                </g>
                <g transform={"rotate(13 174 85)"}>
                  <rect
                    x={"140"}
                    y={"13"}
                    width={"72"}
                    height={"139"}
                    rx={"14"}
                    fill={"#24263c"}
                  />
                  <rect
                    x={"144"}
                    y={"17"}
                    width={"64"}
                    height={"131"}
                    rx={"11"}
                    fill={"#9faaf3"}
                  />
                  <path d={"M144 100Q147 55 208 43V148H144"} fill={"#414986"} />
                  <path d={"M144 123Q173 89 208 91V146H144"} fill={"#ffcf58"} />
                  <rect x={"164"} y={"20"} width={"24"} height={"5"} rx={"3"} />
                </g>
              </svg>
              <b>{"Նոր հեռախոս"}</b>
              <span>{"350,000 ֏ · 6 ամիս"}</span>
            </button>
            <button data-sum={"600000"} data-months={"12"}>
              <svg viewBox={"0 0 300 145"}>
                <circle cx={"205"} cy={"60"} r={"33"} fill={"#ffcb52"} />
                <path
                  d={"M0 130L87 63L128 92L166 70L300 140V145H0"}
                  fill={"#a3bfbc"}
                />
                <path
                  d={"M0 143L124 108L194 118L300 75V145H0"}
                  fill={"#487876"}
                />
                <path d={"M0 115L97 139L300 114V145H0"} fill={"#253e50"} />
                <path
                  d={"M4 65Q50 7 136 57"}
                  fill={"none"}
                  stroke={"#4c696e"}
                  stroke-dasharray={"5 5"}
                />
                <path
                  transform={"translate(147 51)rotate(-23)"}
                  fill={"#25293f"}
                  d={
                    "M-24 0l-8-12h6l10 8h12l-12-24h7L7-4h19q16 4 0 8H7L-9 28h-7L-4 4h-12l-10 8h-6z"
                  }
                />
              </svg>
              <b>{"Ճամփորդություն"}</b>
              <span>{"600,000 ֏ · 12 ամիս"}</span>
            </button>
            <button data-sum={"150000"} data-months={"3"}>
              <svg viewBox={"0 0 300 145"}>
                <circle cx={"150"} cy={"89"} r={"72"} fill={"#f5cf98"} />
                <path
                  d={
                    "M149 62Q81 12 123 16Q147 17 150 62Q161 8 185 18Q211 36 149 62Z"
                  }
                  fill={"none"}
                  stroke={"#9e533e"}
                  strokeWidth={"9"}
                />
                <rect
                  x={"92"}
                  y={"64"}
                  width={"116"}
                  height={"85"}
                  rx={"5"}
                  fill={"#c97654"}
                />
                <rect
                  x={"84"}
                  y={"52"}
                  width={"132"}
                  height={"26"}
                  rx={"5"}
                  fill={"#e58b61"}
                />
                <path fill={"#fff0bd"} d={"M140 52h20v93h-20z"} />
              </svg>
              <b>{"Հատուկ նվեր"}</b>
              <span>{"150,000 ֏ · 3 ամիս"}</span>
            </button>
          </div>
        </section>
        <section id={"steps"}>
          <h2>{"Ինչպե՞ս է աշխատում"}</h2>
          <div className={"steps"}>
            <article>
              <small>{"01"}</small>
              <h3>{"Նշիր նպատակը"}</h3>
              {"Ընտրիր ապրանք խանութից կամ մուտքագրիր անհրաժեշտ գումարը։"}
            </article>
            <article>
              <small>{"02"}</small>
              <h3>{"Ընտրիր ժամկետը"}</h3>
              {
                "Փոխիր ամիսների քանակը՝ քեզ հարմար շաբաթական գումարը գտնելու համար։"
              }
            </article>
            <article>
              <small>{"03"}</small>
              <h3>{"Հետևիր կուտակմանը"}</h3>
              {
                "Անձնական էջում տես՝ որքան ես հավաքել և որքան է մնացել նպատակին հասնելու համար։"
              }
            </article>
          </div>
        </section>
        <section id={"partners"} aria-labelledby={"partners-title"}>
          <h2 id={"partners-title"}>{"Գործընկերներ"}</h2>
          <div className={"p-list"}>
            <a href={"/partners/mobi"} className={"p-tile"}>
              <div style={{ color: "#4a47bb" }}>
                <svg
                  width={"30"}
                  height={"30"}
                  viewBox={"0 0 32 32"}
                  aria-hidden={"true"}
                >
                  <path
                    d={"M5 25V9l11 10L27 9v16"}
                    fill={"none"}
                    stroke={"currentColor"}
                    strokeWidth={"3.6"}
                    strokeLinejoin={"round"}
                    strokeLinecap={"round"}
                  />
                </svg>
                {"mobi."}
              </div>
              {"Փորձնական խանութ ↗"}
            </a>
          </div>
          <a className={"join"} href={"#cooperation"}>
            {"Դառնալ գործընկեր →"}
          </a>
        </section>
        <section id={"faq"}>
          <h2>{"Հաճախ տրվող հարցեր"}</h2>
          <details>
            <summary>{"Իրակա՞ն գումար եմ կուտակում։"}</summary>
            <p>
              {
                "Ոչ։ Այս տարբերակում լիցքավորումն ու գնումը փորձնական են։ Բանկային քարտ անհրաժեշտ չէ։"
              }
            </p>
          </details>
          <details>
            <summary>{"Ինչպե՞ս է հաշվարկվում շաբաթական գումարը։"}</summary>
            <p>
              {
                "Նպատակին հասնելու համար մնացած գումարը բաժանում ենք մնացած շաբաթների թվին և կլորացնում վերև՝ մինչև ամբողջ դրամ։ Վերջին վճարումը կարող է ավելի փոքր լինել։"
              }
            </p>
          </details>
          <details>
            <summary>{"Ապրանքի գինը պահպանվո՞ւմ է մինչև գնման օրը։"}</summary>
            <p>
              {
                "Խնայատուփում պահվում է ընտրված գինը որպես կուտակման նպատակ։ Այն չի ամրագրում ապրանքը կամ վերջնական վաճառքի գինը։"
              }
            </p>
          </details>
          <details>
            <summary>{"Որտե՞ղ են պահպանվում փորձնական տվյալները։"}</summary>
            <p>
              {
                "Նոր խնայատուփերը պահվում են քո ImDram հաշվում։ Նախկին հյուրի տվյալները մնում են բրաուզերում։"
              }
            </p>
          </details>
        </section>
        <section id={"cooperation"}>
          <div>
            <h2>{"Ունե՞ս առցանց խանութ։"}</h2>
            <p>
              {
                "Տես՝ ինչպես կարող է գնորդը հենց ապրանքի էջից սկսել կուտակել ImDram-ով։"
              }
            </p>
          </div>
          <a className={"primary"} href={"/business"}>
            {"Դիտել բիզնեսի օրինակը ↗"}
          </a>
        </section>
        <footer>
          <a href={"/store"}>{"Mobi խանութ ↗"}</a>
          <a href={"/business"}>{"ImDram Business ↗"}</a>
          <br />
          <br />
          {
            "Փորձնական տարբերակ · Բանկ միացված չէ։ Բոլոր գործարքները վիրտուալ են։"
          }
        </footer>
      </main>
      <dialog>
        <button id={"close"} aria-label={"Փակել"}>
          {"×"}
        </button>
        <h2 />
        <form id={"auth"}>
          <label>
            {"Անուն"}
            <input name={"name"} maxLength={60} autoComplete={"given-name"} />
          </label>
          <label>
            {"Էլ․ հասցե"}
            <input
              name={"email"}
              type={"email"}
              required
              autoComplete={"email"}
            />
          </label>
          <label>
            {"Գաղտնաբառ"}
            <input
              name={"password"}
              type={"password"}
              required
              minLength={8}
              maxLength={128}
              placeholder={"Առնվազն 8 նիշ"}
            />
          </label>
          <p>{"Հաշիվը պահվում է Supabase-ում։ Կուտակումները փորձնական են։"}</p>
          <div role={"alert"} />
          <button className={"primary"} />
        </form>
        <button id={"switch"} />
      </dialog>
    </>
  );
}
