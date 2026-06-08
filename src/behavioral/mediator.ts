// MEDIATOR — Behavioral
// Reduces chaotic dependencies by routing all communication
// through a central mediator; components never reference
// each other directly.

interface Mediator {
  notify(sender: UIComponent, event: string, data?: string): void;
}

abstract class UIComponent {
  constructor(
    protected mediator: Mediator,
    public readonly id: string,
  ) {}
  trigger(event: string, data?: string): void {
    this.mediator.notify(this, event, data);
  }
}

// Concrete components
class TextInput extends UIComponent {
  value = "";
  setValue(v: string): void {
    this.value = v;
    this.trigger("change", v);
  }
}

class Button extends UIComponent {
  click(): void {
    this.trigger("click");
  }
}

class StatusLabel extends UIComponent {
  text = "";
}

// Concrete mediator — knows how components interact
class LoginFormMediator implements Mediator {
  private log: string[] = [];

  constructor(
    private emailInput: TextInput,
    private passwordInput: TextInput,
    private submitBtn: Button,
    private status: StatusLabel,
  ) {}

  notify(sender: UIComponent, event: string, data?: string): void {
    if (sender.id === "email" && event === "change") {
      this.log.push(`Email set: ${data}`);
    }

    if (sender.id === "submit" && event === "click") {
      const email = this.emailInput.value;
      const pass = this.passwordInput.value;

      if (!email || !pass) {
        this.status.text = "Error: fill all fields";
        this.log.push("Validation failed");
      } else {
        this.status.text = `Logged in as ${email}`;
        this.log.push(`Login successful: ${email}`);
      }
    }
  }

  getLog(): string[] {
    return this.log;
  }
}

export function runMediator(): void {
  console.log("\n=== MEDIATOR ===");

  const email = new TextInput({ notify() {} } as Mediator, "email");
  const password = new TextInput({ notify() {} } as Mediator, "password");
  const submit = new Button({ notify() {} } as Mediator, "submit");
  const status = new StatusLabel({ notify() {} } as Mediator, "status");

  // Wire up mediator (re-assigns each component's mediator via the field)
  const mediator = new LoginFormMediator(email, password, submit, status);
  // Reassign mediator reference on each component
  (email as any).mediator = mediator;
  (password as any).mediator = mediator;
  (submit as any).mediator = mediator;
  (status as any).mediator = mediator;

  // Simulate user interaction
  submit.click(); // missing fields
  email.setValue("alice@example.com");
  password.setValue("s3cr3t");
  submit.click(); // success

  console.log("  Status:", status.text);
  mediator.getLog().forEach((l) => console.log(`  [log] ${l}`));
}
