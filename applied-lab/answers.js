// Formulas for the original worksheet groups, independent of slider settings.
export const answers = {
  'long/6.1': [
    ['y=f(x)', 'F(x,y)=0'],
    ['y=\\pm\\sqrt{5x^3-3x}', 'y^{\\prime}=\\pm\\frac{15x^2-3}{2\\sqrt{5x^3-3x}}'],
    [
      '2y\\frac{dy}{dx}+3=15x^2',
      '2y\\frac{dy}{dx}=15x^2-3',
      '\\frac{dy}{dx}=\\frac{15x^2-3}{2y}\\quad(y\\ne0)',
    ],
    ['3y^2y^{\\prime}-2=4x^3+2y^{\\prime}', 'y^{\\prime}=\\frac{4x^3+2}{3y^2-2}'],
    ['(4xy^2)^{\\prime}=4y^2+8xyy^{\\prime}', 'y^{\\prime}=\\frac{6x+4y^2}{15y^2-8xy}'],
    [
      'y=\\pm\\sqrt3,\\qquad y^{\\prime}=-x/y',
      'y-\\sqrt3=-\\frac1{\\sqrt3}(x-1)',
      'y+\\sqrt3=\\frac1{\\sqrt3}(x-1)',
    ],
    [
      '-\\sin y\\,y^{\\prime}=4x,\\qquad y^{\\prime}=-\\frac{4x}{\\sin y}',
      '-\\cos y\\,(y^{\\prime})^2-\\sin y\\,y^{\\prime\\prime}=4',
      'y^{\\prime\\prime}=-\\frac{4}{\\sin y}-\\frac{16x^2\\cos y}{\\sin^3y}',
    ],
    ['A(x,y)y^{\\prime}=B(x,y)\\ \\Longrightarrow\\ y^{\\prime}=\\frac{B(x,y)}{A(x,y)}'],
  ],
  'long/6.2': [
    ['F(x,y)=0', 'F_x\\frac{dx}{dt}+F_y\\frac{dy}{dt}=0'],
    [
      'A=\\ell w,\\quad \\ell^{\\prime}=3,\\ w^{\\prime}=2',
      "A'=\\ell' w+\\ell w'",
      '=3(4)+5(2)=22\\ \\mathrm{cm^2/s}',
    ],
    [
      'x=0.8,\\ y=0.6,\\ z=1',
      "y'=-60,\\quad z'=20",
      "xx'+yy'=zz'",
      "x'=\\frac{20-0.6(-60)}{0.8}=70\\ \\mathrm{mph}",
    ],
    [
      '\\tan\\theta=\\frac{s}{2000},\\qquad s^{\\prime}(t)=100t',
      '\\theta^{\\prime}=\\frac{s^{\\prime}/2000}{1+(s/2000)^2}=\\frac{2}{29}\\ \\mathrm{rad/s}',
    ],
    [
      '\\frac{r}{h}=\\frac5{10},\\qquad V=\\frac13\\pi r^2h=\\frac{\\pi}{12}h^3',
      '9=\\frac{\\pi}{4}(6)^2h^{\\prime}\\quad\\Longrightarrow\\quad h^{\\prime}=\\frac1\\pi\\ \\mathrm{ft/min}',
    ],
    ['V^{\\prime}\\ (\\mathrm{ft^3/min}),\\qquad h^{\\prime}\\ (\\mathrm{ft/min})'],
  ],
  'long/6.3': [
    [
      'y=30-x,\\quad P(x)=30x-x^2',
      '\\begin{gathered}P^{\\prime}=30-2x=0\\\\x=y=15,\\qquad P_{\\max}=225\\end{gathered}',
    ],
    [
      'D^2=(x-5)^2+x,\\qquad x\\ge0',
      '\\begin{gathered}(D^2)^{\\prime}=2x-9=0\\\\(x,y)=\\left(\\frac92,\\frac{3\\sqrt2}{2}\\right)\\end{gathered}',
    ],
    [
      'V=x(14-2x)(30-2x),\\quad 0<x<7',
      'V^{\\prime}=4(3x-35)(x-3)',
      'x=3\\ \\mathrm{in},\\quad V_{\\max}=576\\ \\mathrm{in^3}',
    ],
    [
      'L=\\sqrt{x^2+144}+\\sqrt{(30-x)^2+784}',
      '\\frac{x}{\\sqrt{x^2+144}}=\\frac{30-x}{\\sqrt{(30-x)^2+784}}',
      'x=9\\ \\mathrm{ft},\\quad L_{\\min}=15+35=50\\ \\mathrm{ft}',
    ],
    ['\\begin{gathered}0<x<7\\\\V^{\\prime}(3)=0\\\\V(3)=576\\end{gathered}'],
  ],
  'standard/3.2': [
    ['y=x+16', 'x^2+y^2=16'],
    [
      "\\frac{d}{dx}x=1,\\quad \\frac{d}{dx}y=y'",
      "(x^2)'=2x,\\quad (y^2)'=2yy'",
      "(e^{5x})'=5e^{5x}",
      "(e^{5y})'=5e^{5y}y'",
    ],
    [
      '2yy^{\\prime}-15x^2=3y^{\\prime}',
      '2yy^{\\prime}-3y^{\\prime}=15x^2',
      'y^{\\prime}(2y-3)=15x^2',
      '\\frac{dy}{dx}=\\frac{15x^2}{2y-3}',
    ],
    ['3y^2y^{\\prime}-2=4x^3+2y^{\\prime}', 'y^{\\prime}=\\frac{4x^3+2}{3y^2-2}'],
    ['\\cos(xy)(y+xy^{\\prime})=10', 'y^{\\prime}=\\frac{10-y\\cos(xy)}{x\\cos(xy)}'],
    ['y-\\sqrt3=-\\tfrac1{\\sqrt3}(x-1)', 'y+\\sqrt3=\\tfrac1{\\sqrt3}(x-1)'],
    ["F_x=0,\\ F_y\\ne0\\implies y'=0", 'F_y=0,\\ F_x\\ne0\\implies x=x_0'],
    ['y=\\pm2\\sqrt2', 'x=\\pm\\frac4{\\sqrt3}'],
  ],
  'standard/4.4': [
    ['a^2+b^2=c^2'],
    ['a^2+b^2=c^2', '2a\\frac{da}{dt}+2b\\frac{db}{dt}=2c\\frac{dc}{dt}'],
    ['x^2+y^2=z^2', 'x\\frac{dx}{dt}+y\\frac{dy}{dt}=z\\frac{dz}{dt}'],
    [
      'x^2+h^2=z^2',
      '\\frac{dh}{dt}=0,\\qquad x\\frac{dx}{dt}=z\\frac{dz}{dt}',
      '\\frac{dz}{dt}=\\frac{x}{z}\\frac{dx}{dt}',
    ],
  ],
  'standard/4.5': [
    [
      '2y\\frac{dy}{dt}=(12x^3+6)\\frac{dx}{dt}',
      'y^2=9:\\quad y=3\\ \\text{or}\\ y=-3',
      'y=3\\Rightarrow\\frac{dy}{dt}=6,\\qquad y=-3\\Rightarrow\\frac{dy}{dt}=-6',
    ],
    ['F(x,y)=0', 'F_x\\frac{dx}{dt}+F_y\\frac{dy}{dt}=0'],
    [
      'W=4,\\quad L=5,\\quad W^\\prime=2,\\quad L^\\prime=3',
      'A^\\prime=L^\\prime W+LW^\\prime',
      '=3(4)+5(2)=22\\ \\mathrm{cm^2/s}',
    ],
    [
      'x=0.8,\\ y=0.6,\\ z=1',
      "y'=-60,\\quad z'=20",
      "0.8x'+0.6(-60)=20",
      "\\Rightarrow x'=70\\ \\mathrm{mph}",
    ],
  ],
  'standard/5.10': [
    ['Q=Q(x),\\quad x\\in D'],
    ['P=225-(x-15)^2\\le225,\\qquad (15,15)'],
    [
      'S(x)=(x-5)^2+x',
      '\\left(\\frac92,\\frac{3\\sqrt2}2\\right),\\quad d_{\\min}=\\frac{\\sqrt{19}}2',
    ],
    ['V=x(30-2x)(14-2x),\\quad 0<x<7', 'x=3\\ \\mathrm{in},\\qquad V_{\\max}=576\\ \\mathrm{in}^3'],
    [
      'L=\\sqrt{x^2+144}+\\sqrt{(30-x)^2+784}',
      'x=9\\ \\mathrm{ft},\\quad 30-x=21\\ \\mathrm{ft},\\quad L_{\\min}=50\\ \\mathrm{ft}',
    ],
  ],
  'standard/5.11': [
    ['Q=Q(x),\\quad x\\in D'],
    [
      'S(x)=(x-5)^2+x',
      '\\left(\\frac92,\\frac{3\\sqrt2}2\\right),\\quad d_{\\min}=\\frac{\\sqrt{19}}2',
    ],
    [
      'L=\\sqrt{x^2+144}+\\sqrt{(30-x)^2+784}',
      'x=9\\ \\mathrm{ft},\\quad 30-x=21\\ \\mathrm{ft},\\quad L_{\\min}=50\\ \\mathrm{ft}',
    ],
    [
      '(x(3),x(4),x(6),x(9))=(99,103,99,153)',
      '\\max_{3\\le t\\le9}|v(t)|=|v(9)|=45\\ \\mathrm{cm/s}',
    ],
  ],
  'standard/5.12': [
    [
      'y^{\\prime}\\ \\text{controls slope},\\qquad y^{\\prime\\prime}\\ \\text{controls concavity}',
    ],
    [
      '9x^2=\\frac{2y^{\\prime}}y\\quad\\Longrightarrow\\quad y^{\\prime}=\\frac{9x^2y}{2}',
      '\\left.y^{\\prime}\\right|_{(-1,1/2)}=\\frac94>0',
    ],
    [
      'e^y y^{\\prime}=2x,\\qquad e^y\\big[(y^{\\prime})^2+y^{\\prime\\prime}\\big]=2',
      '\\left.y^{\\prime\\prime}\\right|_{(-2,0)}=-14<0',
    ],
    [
      'y^{\\prime}(0)=\\frac{0}{3(1)^2-1}=0',
      'y^{\\prime\\prime}(0)=1>0\\quad\\Longrightarrow\\quad(0,1)\\ \\text{is a local minimum}',
    ],
  ],
};
