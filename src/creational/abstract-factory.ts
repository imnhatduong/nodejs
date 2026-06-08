// ABSTRACT FACTORY — Creational
// Produces families of related objects without specifying their concrete classes.

interface Button {
  render(): string;
}
interface Checkbox {
  render(): string;
}

interface UIFactory {
  createButton(): Button;
  createCheckbox(): Checkbox;
}

// Windows family
class WinButton implements Button {
  render() {
    return "[Win Button]";
  }
}
class WinCheckbox implements Checkbox {
  render() {
    return "[Win Checkbox]";
  }
}

class WinFactory implements UIFactory {
  createButton() {
    return new WinButton();
  }
  createCheckbox() {
    return new WinCheckbox();
  }
}

// Mac family
class MacButton implements Button {
  render() {
    return "(Mac Button)";
  }
}
class MacCheckbox implements Checkbox {
  render() {
    return "(Mac Checkbox)";
  }
}

class MacFactory implements UIFactory {
  createButton() {
    return new MacButton();
  }
  createCheckbox() {
    return new MacCheckbox();
  }
}

// Client depends only on the UIFactory interface
function renderUI(factory: UIFactory): void {
  console.log("  Button:  ", factory.createButton().render());
  console.log("  Checkbox:", factory.createCheckbox().render());
}

export function runAbstractFactory(): void {
  console.log("\n=== ABSTRACT FACTORY ===");
  console.log("  -- Windows --");
  renderUI(new WinFactory());
  console.log("  -- Mac --");
  renderUI(new MacFactory());
}
