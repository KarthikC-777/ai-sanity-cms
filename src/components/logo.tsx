import React from "react";
import Image from "next/image";

export const Logo = () => {
  return (
    <Image
      alt={"Code and Theory"}
      src={`/static/images/logo_secondary_white.svg`}
      style={{ width: "25px", height: "25px" }}
      width={25}
      height={25}
    />
  );
};
export default Logo;
