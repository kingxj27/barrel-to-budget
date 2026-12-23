import { annualCapitalAllowance } from "../../src/capitalAllowance";
import { computeYear } from "../../src/engine";
import { DEFAULT_PARAMS } from "../../src/params";
(globalThis as any).Engine = { computeYear, DEFAULT_PARAMS, annualCapitalAllowance };
