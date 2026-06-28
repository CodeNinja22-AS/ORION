import { EventEmitter } from 'events';
import { OrionEvent, OrionEventType } from '../interfaces/IPlugin';

/**
 * Central Event Bus for the O.R.I.O.N. Platform.
 * All modules communicate via this bus to ensure loose coupling.
 */
export class EventBus {
  private static instance: EventBus;
  private emitter: EventEmitter;

  private constructor() {
    this.emitter = new EventEmitter();
    // Increase limit for a large number of plugins
    this.emitter.setMaxListeners(100);
  }

  public static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  /**
   * Publish an event to the bus.
   * @param event The OrionEvent to dispatch.
   */
  public publish(event: OrionEvent): void {
    console.log(`[EventBus] Emitting ${event.type} from ${event.source}`);
    this.emitter.emit(event.type, event);
  }

  /**
   * Subscribe to a specific event type.
   * @param eventType The type of event to listen for.
   * @param callback The function to handle the event.
   */
  private callbackMap: WeakMap<Function, Function> = new WeakMap();

  public subscribe(eventType: string, callback: (event: OrionEvent) => void): void {
    const safeCallback = async (event: OrionEvent) => {
      try {
        await callback(event);
      } catch (err) {
        console.error(`[EventBus] Error in subscriber for event ${eventType}:`, err);
      }
    };
    this.callbackMap.set(callback, safeCallback);
    this.emitter.on(eventType, safeCallback);
  }

  /**
   * Unsubscribe from a specific event type.
   * @param eventType The type of event to stop listening for.
   * @param callback The function to remove.
   */
  public unsubscribe(eventType: string, callback: (event: OrionEvent) => void): void {
    const safeCallback = this.callbackMap.get(callback) as (...args: any[]) => void;
    if (safeCallback) {
      this.emitter.off(eventType, safeCallback);
      this.callbackMap.delete(callback);
    } else {
      this.emitter.off(eventType, callback);
    }
  }
}
