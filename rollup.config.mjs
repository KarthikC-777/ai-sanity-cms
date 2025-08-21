import commonjs from "@rollup/plugin-commonjs";
import resolve from "@rollup/plugin-node-resolve";
import typescript from "@rollup/plugin-typescript";
import peerDepsExternal from "rollup-plugin-peer-deps-external";
import postcss from "rollup-plugin-postcss";
import preserveDirectives from "rollup-preserve-directives";
import json from "@rollup/plugin-json";
import packageJson from "./package.json" with { type: "json" };
// import excludeDependenciesFromBundle from "rollup-plugin-exclude-dependencies-from-bundle";

const config = {
  input: "index.ts",
  output: [
    {
      file: packageJson.main,
      format: "cjs",
      sourcemap: true,
    },
    {
      file: packageJson.module,
      format: "esm",
      sourcemap: true,
    },
    {
      file: packageJson.types,
      format: "esm",
      sourcemap: false,
    },
  ],
  plugins: [
    peerDepsExternal({ includeDependencies: true }),
    preserveDirectives(),
    resolve({ preferBuiltins: true }),
    json(),
    typescript({
      tsconfig: "tsconfig.build.json",
      outputToFilesystem: true,
    }),
    commonjs(),
    postcss({
      extract: true,
    }),
    // excludeDependenciesFromBundle({
    //   dependencies: true,
    //   peerDependencies: true,
    // }),
  ],
};

export default config;
