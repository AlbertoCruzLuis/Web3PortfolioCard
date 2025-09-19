import toast from "react-hot-toast";
import { ErrorHandlerStrategy } from "./ErrorHandlerStrategy";

export class ToastErrorHandler implements ErrorHandlerStrategy {
  handle(error: any): void {
    const message =
      error?.message || "An unexpected error occurred. Please try again.";

    // toast.error(message);
    console.error("HTTP ERROR:", error);
  }
}
