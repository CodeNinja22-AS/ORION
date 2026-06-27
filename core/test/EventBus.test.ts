import { EventBus } from '../src/bus/EventBus';
import { OrionEventType, OrionEvent } from '../src/interfaces/IPlugin';

describe('EventBus', () => {
  let eventBus: EventBus;

  beforeEach(() => {
    // Note: Since EventBus is a singleton, we need to be careful with state between tests.
    // In a real scenario, we might want a reset() method on the singleton for testing.
    eventBus = EventBus.getInstance();
  });

  it('should allow subscribing to and publishing events', (done) => {
    const testEvent: OrionEvent = {
      type: OrionEventType.SYSTEM_READY,
      payload: { message: 'test' },
      timestamp: new Date(),
      source: 'test'
    };

    const handler = (event: OrionEvent) => {
      expect(event.type).toBe(OrionEventType.SYSTEM_READY);
      expect(event.payload.message).toBe('test');
      eventBus.unsubscribe(OrionEventType.SYSTEM_READY, handler);
      done();
    };

    eventBus.subscribe(OrionEventType.SYSTEM_READY, handler);
    eventBus.publish(testEvent);
  });
});
