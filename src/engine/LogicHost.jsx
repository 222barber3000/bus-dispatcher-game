import { Component } from 'react';

// React-компонент, который держит экземпляр логики и рисует экран.
// Логика меняет своё состояние через setState / forceUpdate, а host перерисовывает View
// со значениями из logic.renderVals().
export default class LogicHost extends Component {
  constructor(props) {
    super(props);
    const { logic: L, view, ...rest } = props;
    this.logic = new L(rest);
    this.logic.__host = this;
    // в режиме разработки игру можно потрогать из консоли браузера: window.__game
    if (import.meta.env && import.meta.env.DEV && typeof window !== 'undefined') window.__game = this.logic;
    this.state = { v: 0, err: null };
  }

  static getDerivedStateFromError(e) {
    return { err: e instanceof Error && e.message ? e.message : String(e) };
  }

  componentDidCatch(e, info) {
    console.error('[game] render error:', e, info?.componentStack || '');
  }

  setLogicState(update, cb) {
    const prev = this.logic.state;
    const patch = typeof update === 'function' ? update(prev) : update;
    this.logic.state = { ...prev, ...patch };
    this.setState(s => ({ v: s.v + 1 }), cb);
  }

  userProps() {
    const { logic, view, ...rest } = this.props;
    return rest;
  }

  componentDidMount() {
    try { this.logic.componentDidMount(); } catch (e) { console.error(e); }
  }

  componentDidUpdate(prevProps) {
    this.logic.props = this.userProps();
    try { this.logic.componentDidUpdate(prevProps); } catch (e) { console.error(e); }
  }

  componentWillUnmount() {
    try { this.logic.componentWillUnmount(); } catch (e) { console.error(e); }
  }

  render() {
    if (this.state.err) return <div className="logic-error">{this.state.err}</div>;
    const View = this.props.view;
    const props = this.userProps();
    this.logic.props = props;
    let vals = props;
    let err = null;
    try {
      vals = { ...props, ...(this.logic.renderVals() || {}) };
    } catch (e) {
      console.error(e);
      err = 'renderVals(): ' + (e instanceof Error && e.message ? e.message : String(e));
    }
    return (
      <div className="game-host">
        {err && <div className="logic-error">{err}</div>}
        <View {...vals} />
      </div>
    );
  }
}
