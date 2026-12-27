import Head from "next/head";
import Script from "next/script";
import { phones } from "../../lib/products";
import type { GetStaticProps } from "next";
type Props = { phone: (typeof phones)[number] };
export const getStaticPaths = () => ({
  paths: phones.map(({ sku }) => ({ params: { sku } })),
  fallback: false,
});
export const getStaticProps: GetStaticProps<Props> = ({ params }) => {
  const phone = phones.find((p) => p.sku === params?.sku);
  return phone ? { props: { phone } } : { notFound: true };
};
export default function Product({ phone }: Props) {
  return (
    <>
      <Head>
        <title>{phone.name + " · Mobi"}</title>
        <link rel="stylesheet" href="/home.css" />
        <link rel="stylesheet" href="/shop.css" />
      </Head>
      <header>
        <a className="logo store-logo" href="/store">
          mobi.
        </a>
        <a href="/">ImDram</a>
      </header>
      <main style={{ maxWidth: 530 }}>
        <a href="/store">← Բոլոր հեռախոսները</a>
        <section style={{ marginTop: 22 }}>
          <div
            className="photo"
            style={{ "--tone": phone.color } as React.CSSProperties}
          >
            <div className="back">
              <i />
              <i />
              <i />
            </div>
            <div className="front" />
          </div>
          <h1 style={{ fontSize: 28 }}>{phone.name}</h1>
          <strong>{phone.price.toLocaleString("en-US")} ֏</strong>
          <div data-kasa={phone.sku} />
          <p>Փորձնական խանութ։ Ապրանքի գինը ցուցադրական է։</p>
        </section>
      </main>
      <Script src="/widget.js" strategy="afterInteractive" />
    </>
  );
}
