<script>
import { h } from 'vue'
const test = (props) => {
  return props.render(h, props?.params, props?.index)
}
test.props = ['render', 'params', 'index']
export default test
</script>
