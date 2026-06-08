// ADAPTER — Structural
// Allows objects with incompatible interfaces to collaborate by wrapping one in a translation layer.

// Existing (incompatible) class
class XmlAnalyticsService {
  getReportAsXml(): string {
    return `<report><visits>1200</visits><bounce>0.42</bounce></report>`;
  }
}

// Target interface our app expects
interface AnalyticsProvider {
  getReport(): { visits: number; bounceRate: number };
}

// Adapter bridges the gap
class XmlToJsonAdapter implements AnalyticsProvider {
  constructor(private service: XmlAnalyticsService) {}

  getReport(): { visits: number; bounceRate: number } {
    const xml = this.service.getReportAsXml();
    // Simplified extraction — real code would use a proper XML parser
    const visits = Number(xml.match(/<visits>(\d+)<\/visits>/)?.[1] ?? 0);
    const bounceRate = Number(
      xml.match(/<bounce>([\d.]+)<\/bounce>/)?.[1] ?? 0,
    );
    return { visits, bounceRate };
  }
}

function printAnalytics(provider: AnalyticsProvider): void {
  const report = provider.getReport();
  console.log(
    `  Visits: ${report.visits}, Bounce rate: ${(report.bounceRate * 100).toFixed(0)}%`,
  );
}

export function runAdapter(): void {
  console.log("\n=== ADAPTER ===");
  const adapter = new XmlToJsonAdapter(new XmlAnalyticsService());
  printAnalytics(adapter); // Visits: 1200, Bounce rate: 42%
}
