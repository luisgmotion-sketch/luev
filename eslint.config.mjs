import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    ignores: [".next/**", "node_modules/**"],
  },
  {
    rules: {
      // O padrao "buscar dados no useEffect ao montar" e o recomendado pela doc do
      // React para fetch client-side sem lib de dados; essa regra (voltada para o
      // React Compiler) da falso positivo nesse caso legitimo.
      "react-hooks/set-state-in-effect": "off",
    },
  },
];

export default eslintConfig;
