export const westTransmission = `
 float westSun(vec3 p){
  float travel=max(0.,p.x+3.6);
  vec2 hit=p.zy+vec2(.082,.466)*travel;
  float d=hit.y-1.775+.12*sin(hit.x*4.33)+.062*cos(hit.x*9.38)+.029*sin(hit.x*27.);
  float edge=.062+.026*travel;
  return mix(.076,1.,smoothstep(-edge,edge,d));
 }`
