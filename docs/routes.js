function portfolioRoute(role, language = "ru") {
  const annual = role === "all" || role === "data";
  return {
    annual,
    href: "https://morty00933.github.io/forecaster/" + (annual ? "#lab" : "#plan"),
    label: language === "en"
      ? annual ? "Compare models" : "Open order plan"
      : annual ? "Сравнить модели" : "Открыть план заказов",
  };
}
