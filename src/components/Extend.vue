<script>
import { h } from 'vue'
const dynamicHeading = (props) => {
  return props.render(h, props.params)
}
dynamicHeading.props = ['render', 'params', 'index']
export default dynamicHeading
</script>
