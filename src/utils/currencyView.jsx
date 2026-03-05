import { getCurrencyData } from "./helpers";


export const CurrencyView = ( price ) => {
  const { amount, icon } = getCurrencyData(price);

  return (
    <span className="inline-flex items-center gap-1">
      <img src={icon} alt="AED" className="w-2 h-2" style={{width: '13px'}} />
      <span>{amount}</span>
    </span>
  );
};