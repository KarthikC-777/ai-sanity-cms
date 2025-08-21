import Image from "next/image";
import Link from "next/link";

export default async function Page() {
  return (
    <div
      style={{
        position: "absolute",
        textAlign: "center",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
      }}
    >
      <div>
        <Image
          alt={"Code and Theory"}
          src={`/static/images/logo_secondary_white.svg`}
          style={{ width: "125px", height: "75px" }}
          width={125}
          height={75}
        />
      </div>
      <div style={{ margin: "1em" }}>
        <Link
          href={`/studio/dashboard`}
          style={{ color: "white", fontFamily: "monospace" }}
        >
          Go to the Content Studio
        </Link>
      </div>
    </div>
  );
}
