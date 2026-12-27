export default function Logo({grande}){
  return <span className={'marca-logo'+(grande?' grande':'')}><img src="/logo.png" alt=""/><span><b>SOLUTECNOLOGY</b><small>INVENTORY</small></span></span>;
}
