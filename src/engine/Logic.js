// Базовый класс логики игры. Повторяет то, что давал рантайм Claude Design (DCLogic):
// props, state, setState, forceUpdate и методы жизненного цикла.
// Связку с React делает LogicHost.jsx.
export default class Logic {
  constructor(props) {
    this.props = props || {};
    this.state = {};
    this.__host = null;
  }

  setState(update, cb) {
    this.__host && this.__host.setLogicState(update, cb);
  }

  forceUpdate() {
    this.__host && this.__host.forceUpdate();
  }

  componentDidMount() {}
  componentDidUpdate() {}
  componentWillUnmount() {}

  /** Значения, которые получает экран (GameView). */
  renderVals() {
    return {};
  }
}
