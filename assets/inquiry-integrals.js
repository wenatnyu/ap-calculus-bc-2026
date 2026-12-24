// Questions 21–38. The same discussion can be opened from multiple packets.
window.ftcInquiries.push(
  {
    id: 21,
    title: '怎样从微分中值定理推出积分中值定理？',
    short: '平均高度一定取得到吗？',
    brief: String.raw`把微分中值定理（MVT）用在累积函数 \(A\) 上。它的割线斜率是 \(f\) 的平均值，切线斜率是 \(f\) 在某一点的值。两种斜率相等，就找到了平均高度。`,
    steps: [
      {
        title: '先把面积变成函数',
        text: String.raw`设 \(a<b\)，且 \(f\) 在 \([a,b]\) 上连续。从 \(a\) 起累积有向面积，得到 \(A\)。由微积分基本定理，\(A\) 在闭区间连续，在开区间可导，且 \(A'(x)=f(x)\)。`,
        math: String.raw`A(x)=\int_a^x f(t)\,dt`
      },
      {
        title: '在累积曲线上找切线',
        text: String.raw`对 \(A\) 用微分中值定理，存在 \(c\in(a,b)\)，使该处切线与端点连成的弦平行。割线的高度差 \(A(b)-A(a)\) 就是整个区间的有向面积。`,
        math: String.raw`A'(c)=\frac{A(b)-A(a)}{b-a}`
      },
      {
        title: '把斜率译回高度',
        text: String.raw`代入 \(A'(c)=f(c)\) 和 \(A(a)=0\)，得到积分中值定理（Mean Value Theorem for Integrals）。宽为 \(b-a\)、高为 \(f(c)\) 的矩形恰好给出相同的有向面积。`,
        math: String.raw`f(c)=\frac1{b-a}\int_a^b f(t)\,dt`
      }
    ],
    note: String.raw`取 \(f(x)=x^2\)，区间为 \([0,3]\)。面积为 \(9\)，平均高度为 \(3\)，解 \(c^2=3\) 得 \(c=\sqrt3\)。平均高度对应的点不一定在区间中点。`
  },
  {
    id: 22,
    title: '经典反常积分中，哪些收敛，哪些发散？',
    short: String.raw`两端的 \(p\) 积分怎样判别？`,
    brief: String.raw`判断反常积分（improper integral），先把有问题的端点换成变量，再取极限。对 \(x^{-p}\)，在零点附近要 \(p<1\) 才收敛，在无穷远处要 \(p>1\) 才收敛。临界值 \(p=1\) 在两端都发散。`,
    steps: [
      {
        title: '靠近零点时看尖峰',
        text: String.raw`从 \(\varepsilon>0\) 积到 \(1\)，再令 \(\varepsilon\to0^+\)。当 \(p\ne1\) 时，只有 \(1-p>0\) 才能让幂次项趋于零。若 \(p=1\)，结果是 \(-\ln\varepsilon\)，趋于正无穷。`,
        math: String.raw`\int_\varepsilon^1 x^{-p}\,dx=\frac{1-\varepsilon^{1-p}}{1-p}\quad(p\ne1)`
      },
      {
        title: '走向无穷远时看尾部',
        text: String.raw`从 \(1\) 积到 \(R\)，再令 \(R\to\infty\)。这次要让幂次项消失，指数必须为负。因此积分收敛当且仅当 \(p>1\)。若 \(p=1\)，则 \(\ln R\to\infty\)。`,
        math: String.raw`\int_1^R x^{-p}\,dx=\frac{R^{1-p}-1}{1-p}\quad(p\ne1)`
      },
      {
        title: '比较衰减与正负抵消',
        text: String.raw`在 \([0,\infty)\) 上，\(1/(1+x^2)\) 的积分由反正切给出 \(\pi/2\)。高斯函数 \(e^{-x^2}\) 的积分为 \(\sqrt\pi/2\)，其尾部在 \(x\ge1\) 时可用 \(e^{-x}\) 控制。狄利克雷积分则依靠逐渐缩小的正负波瓣抵消。`,
        math: String.raw`\int_0^\infty\frac{\sin x}{x}\,dx=\frac\pi2`
      }
    ],
    note: String.raw`在 \(0\) 处把 \(\sin x/x\) 连续补为 \(1\)。远处每段长为 \(\pi\) 的波瓣面积绝对值递减至零，符号交替。但第 \(k\) 段 \([(k-1)\pi,k\pi]\) 的绝对面积至少为 \(2/(k\pi)\)，故它只条件收敛（conditional convergence）。更多收敛的例子见追问 38。`
  },
  {
    id: 23,
    title: '斜率场里会有交点吗？两条解曲线能经过同一点吗？',
    short: '解曲线能相交吗？',
    brief: String.raw`斜率场（slope field）的短线段只表示中心点的方向。对 \(y'=F(x,y)\)，同一点只能有一种指定斜率。但若解不唯一，两条不同的解可以带着相同的斜率经过这个点。`,
    steps: [
      {
        title: '只读短线段的中心',
        text: String.raw`在每个取样点 \((x_0,y_0)\) 画一小段直线。把短线段画得很长，邻近的线段就可能交叉。这个交叉点并不代表那里出现了两个斜率。`,
        math: String.raw`m=F(x_0,y_0)`
      },
      {
        title: '验算两条不同的解',
        text: String.raw`考虑 \(y'=3y^{2/3}\)，其中 \(y^{2/3}=(\sqrt[3]y)^2\)。恒为零的函数满足方程。再代入 \(y=x^3\)，右边恰好等于它的导数。`,
        math: String.raw`3(x^3)^{2/3}=3x^2=(x^3)'`
      },
      {
        title: '比较它们在原点的切线',
        text: String.raw`两条曲线都过原点，切线都是 \(x\) 轴。立方曲线从轴下方穿到上方，零解始终留在轴上。它们共用一条切线，邻近的函数值却不同。`,
        math: String.raw`\begin{aligned}y_1(0)&=y_2(0)=0\\y_1'(0)&=y_2'(0)=0\end{aligned}`
      }
    ],
    note: String.raw`若初值问题在相遇点附近有唯一解，两条解在该点附近就必须重合。这个例子中，\(F(y)=3y^{2/3}\) 在 \(y=0\) 处不可导，参见追问 24。`
  },
  {
    id: 24,
    title: '给定初始点，什么时候能保证微分方程的解唯一？',
    short: '初始点能决定唯一解吗？',
    brief: String.raw`一个常用的充分条件是 \(F\) 和它对 \(y\) 的偏导数 \(F_y\) 在初始点附近的一个矩形内都连续。此时存在唯一的局部解（unique local solution）。保证的范围可能很小。`,
    steps: [
      {
        title: '把方程和起点一起看',
        text: String.raw`初值问题（initial value problem）给出一个斜率规则和一个起点。以 \(y'=y\) 为例，曲线 \(y=Ce^x\) 都遵循同一条规则，经过 \((0,1)\) 的那一条要求 \(C=1\)。`,
        math: String.raw`y'=F(x,y),\qquad y(x_0)=y_0`
      },
      {
        title: '检查起点附近的斜率变化',
        text: String.raw`计算 \(F_y\) 时固定 \(x\)，只让 \(y\) 变化。若 \(F\) 和 \(F_y\) 在起点附近连续，在更小的闭矩形上就能用同一常数 \(L\) 限制斜率之差。这是关于 \(y\) 的局部 Lipschitz 条件。`,
        math: String.raw`|F(x,u)-F(x,v)|\le L|u-v|`
      },
      {
        title: '读清定理保证的范围',
        text: String.raw`存在唯一性定理（existence and uniqueness theorem）保证在某个含 \(x_0\) 的小区间上有且只有一个解。例中 \(F=y\)、\(F_y=1\)，条件处处成立，且求出的解能延伸到整个实轴。`,
        math: String.raw`y'=y,\quad y(0)=1\ \Longrightarrow\ y=e^x`
      }
    ],
    note: String.raw`充分条件失效时，单凭这条定理无法判断唯一性。追问 23 用两条不同的解证明了不唯一。追问 25 则展示了即使处处光滑，解也可能在有限位置趋于无穷大。`
  },
  {
    id: 25,
    title: String.raw`这道初值题为什么只取 \(x<\sqrt[3]{4}\)？`,
    short: '怎样找最大存在区间？',
    brief: String.raw`从初始点 \((1,1)\) 沿解曲线向两侧走。往左可以一直延伸，往右却在 \(x=\sqrt[3]{4}\) 遇到竖直渐近线（vertical asymptote）。最大存在区间必须包含初始横坐标 \(1\)。`,
    steps: [
      {
        title: '分离变量并积分',
        text: String.raw`由 \(y'=(xy)^2\) 和 \(y(1)=1\)，在起点附近 \(y\ne0\)。把 \(y^2\) 移到左边，得到 \(y^{-2}\,dy=x^2\,dx\)。另有零解，但它不经过指定的点。`,
        math: String.raw`-\frac1y=\frac{x^3}{3}+C`
      },
      {
        title: '用初始点确定常数',
        text: String.raw`代入 \((1,1)\)，得到 \(-1=1/3+C\)，所以 \(C=-4/3\)。解出 \(y\) 后，检查分母在哪些位置为零。`,
        math: String.raw`y=\frac{3}{4-x^3}`
      },
      {
        title: '沿着经过起点的分支走',
        text: String.raw`当 \(x\) 从左边趋近 \(\sqrt[3]{4}\) 时，分母从正侧趋于零，\(y\to+\infty\)。这里无法补上一个有限函数值让解连续。含 \(1\) 的最大存在区间（maximal interval of existence）因此止于此处。`,
        math: String.raw`x\in\left(-\infty,\sqrt[3]{4}\right)`
      }
    ],
    note: String.raw`原方程的右侧 \(x^2y^2\) 在平面上处处有定义。限制来自这条特解在有限位置的发散。右侧分支同样满足方程，为什么不一起写？见追问 26。`
  },
  {
    id: 26,
    title: String.raw`写 \(x\ne\sqrt[3]{4}\) 也能代入检验，为什么还要求一个区间？`,
    short: '右边的分支也满足方程吗？',
    brief: String.raw`确实能通过逐点检验。问题在于，初始条件只能决定与起点连在一起的那条解曲线。横跨断点后，另一侧可以换一条解，左边的所有数据仍然相同。`,
    steps: [
      {
        title: '确认两边都满足方程',
        text: String.raw`令 \(a=\sqrt[3]{4}\)。对 \(y=3/(4-x^3)\) 求导，下式在 \(x<a\) 和 \(x>a\) 都成立。左边的曲线还经过 \((1,1)\)。`,
        math: String.raw`y'=\frac{9x^2}{(4-x^3)^2}=x^2y^2`
      },
      {
        title: '只换掉右边的曲线',
        text: String.raw`保持左侧不动，把右侧换成零解。新函数在每个允许的 \(x\) 处仍满足方程，也满足 \(y(1)=1\)。在 \(x=2\) 处，原式给出 \(-3/4\)，新函数却给出 \(0\)。`,
        math: String.raw`y=\begin{cases}3/(4-x^3),&x<a,\\0,&x>a.\end{cases}`
      },
      {
        title: '用区间表达从起点延伸',
        text: String.raw`初值问题通常把解定义在含起点的区间（interval）上。若要从 \(1\) 延伸到 \(2\)，就必须经过 \(a\)。由于左侧在此发散，两个分支不能连成一条可导曲线。`,
        math: String.raw`1<a<2,\qquad \lim_{x\to a^-} y(x)=+\infty`
      }
    ],
    note: String.raw`这与追问 11 中的 \(\int 1/x\,dx\) 相似。在两个互不连通的区间上，积分常数可以独立选择。左边的一个条件并不会自动传到右边。`
  },
  {
    id: 27,
    title: String.raw`换元只看到 \(du\) 和 \(dx\) 的替换，链式法则藏在哪里？`,
    short: '换元和链式法则有什么关系？',
    brief: String.raw`先对 \(-\cos(x^3)\) 求导就能看清。外层给出 \(\sin(x^3)\)，内层贡献 \(3x^2\)。换元（substitution）时把 \(3x^2\,dx\) 合成 \(du\)，正好接住了链式法则中的内层导数。`,
    steps: [
      {
        title: '先正向求一次导数',
        text: String.raw`把 \(-\cos(x^3)\) 拆成 \(u=x^3\) 和 \(y=-\cos u\)。当 \(x\) 改变时，\(u\) 按 \(3x^2\) 的速率变化，\(y\) 再按 \(\sin u\) 随 \(u\) 变化。这两段速率要相乘。`,
        math: String.raw`\frac{dy}{dx}=\sin(x^3)\cdot3x^2`
      },
      {
        title: '反向识别两个因子',
        text: String.raw`现在要求 \(\int 3x^2\sin(x^3)\,dx\)。把正弦里面的 \(x^3\) 记作 \(u\)。写 \(du=3x^2\,dx\) 时，就把上一步的内层导数连同 \(dx\) 一起收进了 \(du\)。`,
        math: String.raw`\int\sin(x^3)\,3x^2\,dx=\int\sin u\,du`
      },
      {
        title: '求原函数，再换回去',
        text: String.raw`对 \(u\) 积分得到 \(-\cos u+C\)。换回 \(x\) 后，对答案求导就回到了第一步。若原题缺少 \(3x^2\)，直接写同一个答案就会多出这个因子。`,
        math: String.raw`\int 3x^2\sin(x^3)\,dx=-\cos(x^3)+C`
      }
    ],
    note: String.raw`一般地，当 \(H'=h\) 时，链式法则（chain rule）给出 \((H(g(x)))'=h(g(x))g'(x)\)。把这个等式从右往左读，就得到了换元积分的依据。`
  },
  {
    id: 28,
    title: String.raw`积分 \(\cos^3x\) 时为什么选 \(u=\sin x\)？换成 \(\sin^3x\) 呢？`,
    short: '正弦或余弦的奇次幂怎么拆？',
    brief: String.raw`奇次幂可以拆出一个因子留给微分。余弦留一个 \(\cos x\,dx\)，就令 \(u=\sin x\)。正弦留一个 \(\sin x\,dx\)，就令 \(u=\cos x\)，同时带上负号。`,
    steps: [
      {
        title: '先为微分留一个余弦',
        text: String.raw`把 \(\cos^3x\) 拆成 \(\cos^2x\cos x\)。由勾股恒等式（Pythagorean identity），剩下的平方可写成 \(1-\sin^2x\)。令 \(u=\sin x\)，刚好有 \(du=\cos x\,dx\)。`,
        math: String.raw`\int\cos^3x\,dx=\int(1-u^2)\,du`
      },
      {
        title: '看哪种换元最省事',
        text: String.raw`对 \(1-u^2\) 直接积分，再换回去。若令 \(u=1-\sin^2x\)，则 \(du=-2\sin x\cos x\,dx\)，原式缺少一个 \(\sin x\)。若用二倍角降幂，还得处理 \(\cos(2x)\cos x\)。`,
        math: String.raw`\int\cos^3x\,dx=\sin x-\frac{\sin^3x}{3}+C`
      },
      {
        title: '交换正弦与余弦',
        text: String.raw`把 \(\sin^3x\) 写成 \((1-\cos^2x)\sin x\)。令 \(u=\cos x\)，则 \(du=-\sin x\,dx\)。积分变成 \(-\int(1-u^2)\,du\)，负号作用于两项。`,
        math: String.raw`\int\sin^3x\,dx=\frac{\cos^3x}{3}-\cos x+C`
      }
    ],
    note: String.raw`推广到 \(\sin^m x\cos^n x\)，其中 \(m,n\) 为非负整数。只要有一个指数是奇数，就能从那一项留出一个因子。两个都是偶数时，见追问 29。`
  },
  {
    id: 29,
    title: String.raw`\(\sin^2x\cos^2x\) 和 \(\cos^4x\) 怎样用二倍角公式降幂？`,
    short: '两个指数都是偶数怎么办？',
    brief: String.raw`第一题先把 \(\sin x\cos x\) 合成一半的 \(\sin(2x)\)，再降幂。第二题先把 \(\cos^2x\) 写成 \((1+\cos(2x))/2\)，平方后再处理 \(\cos^2(2x)\)。`,
    steps: [
      {
        title: '先配成一对，再把角加倍',
        text: String.raw`由 \(\sin(2x)=2\sin x\cos x\)，第一题的被积函数等于 \(\tfrac14\sin^2(2x)=\tfrac18(1-\cos(4x))\)。积分时，\(\cos(4x)\) 对应的原函数还要除以 \(4\)。`,
        math: String.raw`\begin{aligned}&\int\sin^2x\cos^2x\,dx\\&\quad=\frac{x}{8}-\frac{\sin(4x)}{32}+C\end{aligned}`
      },
      {
        title: '第四次幂分两轮降幂',
        text: String.raw`第二题从 \(\cos^4 x=\tfrac14(1+\cos(2x))^2\) 开始。展开保留中间项 \(2\cos(2x)\)，再用 \(\cos^2(2x)=(1+\cos(4x))/2\)。`,
        math: String.raw`\cos^4x=\frac38+\frac12\cos 2x+\frac18\cos 4x`
      },
      {
        title: '逐项积分，检查角度系数',
        text: String.raw`常数项给出线性项。\(\cos(2x)\) 积分后系数再除以 \(2\)，\(\cos(4x)\) 积分后系数再除以 \(4\)。求导时这些因子会乘回来。`,
        math: String.raw`\begin{aligned}&\int\cos^4x\,dx\\&\quad=\frac{3x}{8}+\frac{\sin 2x}4+\frac{\sin 4x}{32}+C\end{aligned}`
      }
    ],
    note: String.raw`用一个完整周期检查常数项。在 \([0,\pi]\) 上，两个余弦项的积分都为零。因此两题的平均值分别为 \(1/8\) 和 \(3/8\)。`
  },
  {
    id: 30,
    title: String.raw`积分 \(\tan^m x\sec^n x\) 时，怎样按奇偶性选换元？`,
    short: '正切与正割该留哪个因子？',
    brief: String.raw`设 \(m,n\) 为非负整数。若 \(n\) 是正偶数，留 \(\sec^2x\,dx\)，令 \(u=\tan x\)。若 \(m\) 是奇数且 \(n\ge1\)，留 \(\sec x\tan x\,dx\)，令 \(u=\sec x\)。两条都适用时可任选。`,
    steps: [
      {
        title: '正割是正偶次幂',
        text: String.raw`以 \(\tan^2x\sec^4x\) 为例。先留 \(\sec^2x\,dx=du\)，其中 \(u=\tan x\)。另一对正割用 \(\sec^2x=1+\tan^2x\) 化成 \(1+u^2\)。`,
        math: String.raw`\int u^2(1+u^2)\,du=\frac{u^3}3+\frac{u^5}5+C`
      },
      {
        title: '正切是奇次幂且含正割',
        text: String.raw`以 \(\tan^3x\sec^3x\) 为例。先留 \(\sec x\tan x\,dx=du\)，其中 \(u=\sec x\)。剩下的 \(\tan^2x\sec^2x\) 变成 \((u^2-1)u^2\)。`,
        math: String.raw`\int (u^2-1)u^2\,du=\frac{u^5}5-\frac{u^3}3+C`
      },
      {
        title: '余切和余割怎样类比',
        text: String.raw`由 \(\csc^2x=1+\cot^2x\)，奇偶规则照用。留 \(\csc^2x\,dx\) 时令 \(u=\cot x\)，留 \(\csc x\cot x\,dx\) 时令 \(u=\csc x\)。这两种微分都带负号。`,
        math: String.raw`\int\cot^2x\csc^2x\,dx=-\frac{\cot^3x}3+C`
      }
    ],
    note: String.raw`别忘了把前两步的 \(u\) 分别换回 \(\tan x\) 与 \(\sec x\)。若 \(m\) 偶、\(n\) 奇，可用 \(\tan^2x=\sec^2x-1\) 化为正割奇次幂，再用分部积分降幂。若 \(n=0\)，可用 \(\tan^2x=\sec^2x-1\) 逐次降低正切幂次。`
  },
  {
    id: 31,
    title: '生活中什么时候需要用截面求体积？',
    short: '杯子要用多少陶瓷？隧道要挖多少岩石？',
    brief: String.raw`陶瓷杯的厚度可能随高度变化，隧道的宽度也可能沿途变化。先在每个横截面（cross section）上圈出要计算的部分。把截面积 \(A(x)\) 乘以薄片厚度，再沿切片方向累加，就得到体积 \(V=\int_a^b A(x)\,dx\)。`,
    steps: [
      {
        title: '一只杯子要用多少陶瓷？',
        text: String.raw`把高 \(H\) 的单层陶瓷杯水平切开。杯壁截面是两个同心圆之间的圆环（washer），外、内半径分别为 \(R(y)\)、\(r(y)\)。算陶瓷用量时要扣掉内腔。实心杯底没有空腔，取 \(r(y)=0\)。`,
        math: String.raw`V=\pi\int_0^H\!\big[R(y)^2-r(y)^2\big]\,dy`
      },
      {
        title: '隧道挖一小段，要挖走多少岩石？',
        text: String.raw`在一条直隧道中，垂直于前进方向取截面。假设截面是半圆（semicircle），路面宽 \(s(x)\) 就是直径。前进一小段 \(\Delta x\)，挖走的岩石体积约为 \(A(x)\,\Delta x\)。`,
        math: String.raw`A(x)=\frac12\pi\left(\frac{s(x)}2\right)^2=\frac{\pi}{8}s(x)^2`
      },
      {
        title: '整条隧道逐渐变宽，怎么算？',
        text: String.raw`隧道长 \(100\) 米，宽度从 \(6\) 米线性增加到 \(10\) 米。距入口 \(x\) 米处，\(s(x)=6+0.04x\)。把各处的半圆面积沿隧道长度积分，得到开挖量。`,
        math: String.raw`\begin{aligned}V&=\frac{\pi}{8}\int_0^{100}(6+0.04x)^2\,dx\\&=\frac{2450\pi}{3}\,\mathrm{m}^3\approx 2566\,\mathrm{m}^3\end{aligned}`
      }
    ],
    note: String.raw`遇到形状不规则的隧道，可以每隔几米实测一次截面积。用相邻两处面积的平均值乘以间距，再把各段相加，就是梯形法（trapezoidal rule）估算的开挖量。`
  },
  {
    id: 32,
    title: '什么时候该用分部积分？怎样和换元法区分？',
    short: '换元还是分部积分？',
    brief: String.raw`先找内层函数及其导数，能一起换掉就试换元法（substitution）。否则，若一个因子求导后变简单，另一个容易积分，就试分部积分（integration by parts）。`,
    steps: [
      {
        title: '先看角度里有没有平方',
        text: String.raw`在 \(\int x\sin(x^2)\,dx\) 中，内层 \(x^2\) 的导数正好是外面因子 \(x\) 的两倍。取 \(u=x^2\)，就能把所有 \(x\) 一次换掉。`,
        math: String.raw`\int x\sin(x^2)\,dx=\tfrac12\int\sin u\,du`
      },
      {
        title: '再看讲义第 1 题',
        text: String.raw`换成 \(\int x\sin x\,dx\)，角度里的 \(x\) 求导只得 \(1\)。这次让前面的 \(x\) 求导，令 \(\sin x\) 积分。`,
        math: String.raw`\begin{aligned}u&=x,&dv&=\sin x\,dx\\ du&=dx,&v&=-\cos x\end{aligned}`
      },
      {
        title: '检查剩下的积分',
        text: String.raw`设 \(I=\int x\sin x\,dx\)。由乘积法则（product rule）得到 \(\int u\,dv=uv-\int v\,du\)。代入后，余下的积分中不再有因子 \(x\)。`,
        math: String.raw`\begin{aligned}I&=-x\cos x+\int\cos x\,dx\\&=-x\cos x+\sin x+C\end{aligned}`
      }
    ],
    note: String.raw`看到乘积时，先看两个因子之间的关系。若分部积分后更复杂，试着交换两者的角色。怎样选 \(u\)，见追问 33。`
  },
  {
    id: 33,
    title: String.raw`分部积分的中文口诀是什么？怎样选 \(u\) 和 \(dv\)？`,
    short: '“反对幂三指”怎么用？',
    brief: String.raw`“反对幂三指”依次是反三角、对数、幂、三角、指数。通常先试让排在前面的因子作 \(u\)，其余部分连同 \(dx\) 作 \(dv\)。英文口诀 ILATE 与这个顺序对应，LIATE 把前两类对调。`,
    steps: [
      {
        title: '口诀给出试选顺序',
        text: String.raw`I 代表反三角函数（inverse trigonometric），L 代表对数函数（logarithmic），A 代表代数函数（algebraic），包括常见的幂。T 和 E 分别代表三角函数和指数函数。`,
        math: String.raw`\underbrace{\arctan x}_{\mathrm I}\quad\underbrace{\ln x}_{\mathrm L}\quad\underbrace{x^2}_{\mathrm A}\quad\underbrace{\sin x}_{\mathrm T}\quad\underbrace{e^x}_{\mathrm E}`
      },
      {
        title: '把两种选法比一比',
        text: String.raw`讲义中的 \(x\sin x\)，幂排在三角之前。让 \(x\) 求导，剩下的只含余弦。若反过来，\(x\) 积分升为二次幂，反而更难。`,
        math: String.raw`\begin{aligned}u=x&\implies v\,du=-\cos x\,dx\\u=\sin x&\implies v\,du=\tfrac{x^2}{2}\cos x\,dx\end{aligned}`
      },
      {
        title: '只有一个因子也能分部',
        text: String.raw`对 \(x>0\)，把 \(\ln x\) 看成 \(\ln x\cdot1\)。取 \(u=\ln x\)、\(dv=dx\)，得到 \(du=dx/x\)、\(v=x\)。两个 \(x\) 正好约去。`,
        math: String.raw`\begin{aligned}\int\ln x\,dx&=x\ln x-\int1\,dx\\&=x\ln x-x+C\end{aligned}`
      }
    ],
    note: String.raw`口诀只是经验。先确认 \(dv\) 好积，再看 \(\int v\,du\) 是否更容易。遇到多项式需要反复求导时，可以用追问 34 的表格法。`
  },
  {
    id: 34,
    title: '分部积分的表格法为什么成立？为什么要正负交替？',
    short: '表格法的斜线和正负号从哪来？',
    brief: String.raw`表格法（tabular integration）把多次分部积分写进两列。记住“左导右积，斜乘交替，左零收笔”。每条向右下的斜线都是一次分部积分的 \(uv\) 项，每次留下的积分都多乘了一个负号。`,
    steps: [
      {
        title: '第一条斜线从正号开始',
        text: String.raw`设 \(I=\int x^2e^x\,dx\)。左列从 \(x^2\) 开始，右列从 \(e^x\) 开始。右列向下走一格才得到 \(v\)，所以第一项是左上乘右下。`,
        math: String.raw`I=x^2e^x-\int 2xe^x\,dx`
      },
      {
        title: '第二次分部时，括号外还有负号',
        text: String.raw`把余下的积分再分部。外面的减号使第二条斜线带负号，同时把新余项变成正号。若在这里停笔，必须保留这个积分。`,
        math: String.raw`\begin{aligned}I&=x^2e^x-\Bigl(2xe^x-\int2e^x\,dx\Bigr)\\&=x^2e^x-2xe^x+\int2e^x\,dx\end{aligned}`
      },
      {
        title: '左列求导到零，余项消失',
        text: String.raw`最后一条斜线给出 \(+2e^x\)，剩下 \(-\int0\cdot e^x\,dx\)，常数并入 \(C\)。讲义第 2 题的 \(x^4\sin x\) 同理，共有五条斜线。`,
        math: String.raw`I=e^x(x^2-2x+2)+C`
      }
    ],
    note: String.raw`画完第 \(n\) 条斜线就停时，在箭头终点所在行，把左右两项相乘再积分，符号为 \((-1)^n\)。若余项已经好积，就可以提前停表，见追问 35。右列本身的正负号也要保留，例如 \(\sin x\) 的一个原函数是 \(-\cos x\)。`
  },
  {
    id: 35,
    title: String.raw`第 12 题 \(\int_1^e x^4\ln x\,dx\) 为什么只需分部一次？`,
    short: '第 12 题 · 对数乘四次幂怎么积？',
    brief: String.raw`6.11 Test Prep 第 12 题中，取 \(u=\ln x\)、\(dv=x^4\,dx\)。对数求导产生的 \(1/x\) 刚好能约掉一个 \(x\)，余下的积分直接用幂法则（power rule）即可。`,
    steps: [
      {
        title: '让对数求导，让幂函数积分',
        text: String.raw`若让 \(x^4\) 求导，就得先求 \(\ln x\) 的原函数。反过来，\(\ln x\) 求导一次就消去了对数，\(x^4\) 也容易积分。`,
        math: String.raw`\begin{aligned}u&=\ln x,&dv&=x^4\,dx\\du&=\frac{dx}{x},&v&=\frac{x^5}{5}\end{aligned}`
      },
      {
        title: '做一次分部就停表',
        text: String.raw`记原积分为 \(I\)。斜线给出 \(uv\)。箭头终点那一行给出 \(v\,du=\tfrac{x^5}{5}\cdot\tfrac{dx}{x}=\tfrac{x^4}{5}\,dx\)。保留减号，直接积分。`,
        math: String.raw`\begin{aligned}I&=\left[\frac{x^5\ln x}{5}\right]_1^e-\int_1^e\frac{x^4}{5}\,dx\\&=\left[\frac{x^5\ln x}{5}-\frac{x^5}{25}\right]_1^e\end{aligned}`
      },
      {
        title: '减去下限值，负号变正号',
        text: String.raw`记原函数为 \(F\)。上限处 \(\ln e=1\)。下限处 \(\ln 1=0\)，只消去第一项，仍剩 \(-1/25\)。选 B。`,
        math: String.raw`\begin{aligned}I&=F(e)-F(1)\\&=\frac{4e^5}{25}-\left(-\frac1{25}\right)=\frac{4e^5+1}{25}\end{aligned}`
      }
    ],
    note: String.raw`<a href="../resources/unit-6/6.11/packet.pdf#page=4" target="_blank" rel="noopener">6.11 · Test Prep 第 12 题（PDF 第 4 页）↗</a> 的上限是 \(e\)。同一份讲义的 Practice 第 5 题上限是 \(e^2\)。两题可以用同一个原函数，但上限要分别代入。`
  },
  {
    id: 36,
    title: '正负无穷为什么不能抵消？',
    short: '奇函数的反常积分一定是零吗？',
    brief: String.raw`第 5 题中，\(1/x\) 的图像关于原点对称。左右等距截断时，有向面积之和确实为零，得到的是柯西主值（Cauchy principal value）。普通反常积分要求两侧分别收敛，这道题发散。`,
    steps: [
      {
        title: '先看能抵消的部分',
        text: String.raw`取 \(0<\varepsilon<1/2\)，在零点左右各留出距离 \(\varepsilon\)。因为 \(1/x\) 是奇函数（odd function），右侧每一小条正面积，左侧都有大小相等的负面积与它配对。`,
        math: String.raw`\int_{-1}^{-\varepsilon}\frac{dx}{x}+\int_\varepsilon^1\frac{dx}{x}=0`
      },
      {
        title: '右边再往零点靠近一点',
        text: String.raw`左边停在 \(-2\varepsilon\)，右边从 \(\varepsilon\) 开始。抵消后，右侧多出一条窄带。把 \(\varepsilon\) 减半，窄带的宽度减半，对应的高度翻倍，面积保持不变。`,
        math: String.raw`\int_\varepsilon^{2\varepsilon}\frac{dx}{x}=\ln\frac{2\varepsilon}{\varepsilon}=\ln 2`
      },
      {
        title: '两边分别取极限',
        text: String.raw`让 \(a,b\) 各自趋于 \(0^+\)。左段 \(\ln a\to-\infty\)，右段 \(-\ln b\to+\infty\)。两侧都发散，原积分发散。`,
        math: String.raw`\begin{aligned}S(a,b)&=\int_{-1}^{-a}\frac{dx}{x}+\int_b^1\frac{dx}{x}\\&=\ln a-\ln b=\ln\frac ab\end{aligned}`
      }
    ],
    note: String.raw`取 \(a=b\) 得 \(0\)，取 \(a=2b\) 得 \(\ln 2\)，取 \(b=2a\) 得 \(-\ln 2\)。三种截法都能无限靠近零点。\(+\infty\) 与 \(-\infty\) 只说明变化的方向，无法保证两块面积一样大。为什么要求两边分别收敛？见追问 37。`
  },
  {
    id: 37,
    title: '区间已经对称了，为什么还要两边分别收敛？',
    short: '能直接取柯西主值吗？',
    brief: String.raw`可以求柯西主值（Cauchy principal value）。第 5 题的主值是 \(0\)。区间 \([-1,1]\) 规定了外端点，主值还要求在 \(0\) 两边挖去等长的一段。普通反常积分要求两边各自靠近 \(0\) 时，总和都趋向同一个有限值。`,
    steps: [
      {
        title: '对称截断只检验一种取法',
        text: String.raw`左右两边可以分别停在 \(-a\) 和 \(b\)。求主值时，令 \(a=b=\varepsilon\)，再让 \(\varepsilon\to0^+\)。对奇函数 \(1/x\)，每次对称截断后的两块有向面积都恰好抵消。`,
        math: String.raw`\operatorname{PV}\!\int_{-1}^{1}\frac{dx}{x}=0`
      },
      {
        title: '固定左边，只多算右边一小段',
        text: String.raw`假如两次截断的总和都已很接近同一个数，它们的差就必须很小。左边相同，差只来自右边。对 \(1/x\)，从 \(\varepsilon\) 再靠近到 \(\varepsilon/10\)，无论多靠近零点，每次都多出同样的面积。`,
        math: String.raw`\int_{\varepsilon/10}^{\varepsilon}\frac{dx}{x}=\ln 10`
      },
      {
        title: '换一个也有竖直渐近线的奇函数',
        text: String.raw`取 \(f(x)=1/\sqrt[3]{x}\)。右边从 \(0\) 到 \(\varepsilon\) 的全部面积只有 \(\tfrac32\varepsilon^{2/3}\)，会趋于零。左边也一样可以控制误差。两边分别收敛，普通反常积分就等于零。`,
        math: String.raw`\int_{-1}^{1}\frac{dx}{\sqrt[3]{x}}=-\frac32+\frac32=0`
      }
    ],
    note: String.raw`这就是柯西收敛准则（Cauchy criterion）的思路。只改右边的截断点，右边任意两个足够靠近 \(0\) 的截断值之差都必须足够小，所以右侧收敛。只改左边也一样。反过来，两侧各自收敛，总和自然与截法无关。追问 36 可以切换三种截法，追问 38 给出更多收敛的例子。`
  },
  {
    id: 38,
    title: '六个经典反常积分为什么收敛？',
    short: '六个收敛的反常积分',
    brief: String.raw`先看积分在哪儿遇到困难。端点无界时，检查剩下的面积能否趋于零。区间无限长时，函数可能衰减得很快，也可能靠振荡收敛。下面从 \(\ln x\) 和反正弦的导函数讲到伽马、高斯、狄利克雷和菲涅耳积分。`,
    steps: [
      {
        title: '端点处无界，面积仍然有限',
        text: String.raw`第一题分部积分，利用 \(x\ln x\to0\)（\(x\to0^+\)）。第二题在 \(0\) 处分开，原函数 \(\arcsin x\) 在两端的极限分别为 \(-\pi/2\) 和 \(\pi/2\)。`,
        math: String.raw`\begin{aligned}\int_0^1\ln x\,dx&=-1\\[3pt]\int_{-1}^1\frac{dx}{\sqrt{1-x^2}}&=\pi\end{aligned}`
      },
      {
        title: '区间无限长，尾部衰减得快',
        text: String.raw`伽马积分（Gamma integral）取非负整数 \(n\)，反复分部积分得到阶乘。高斯积分（Gaussian integral）在 \(|x|\ge1\) 时可用 \(e^{-|x|}\) 比较来证明收敛，精确值还需另算。`,
        math: String.raw`\begin{aligned}\int_0^\infty x^n e^{-x}\,dx&=n!\\[3pt]\int_{-\infty}^\infty e^{-x^2}\,dx&=\sqrt\pi\end{aligned}`
      },
      {
        title: '振荡时，比较每一瓣的面积',
        text: String.raw`狄利克雷积分（Dirichlet integral）的波瓣越来越矮。菲涅耳积分（Fresnel integral）的波瓣一样高，却越来越窄。令 \(u=x^2\)，第二题变成对 \(\cos u/(2\sqrt u)\) 积分，就能看见衰减。`,
        math: String.raw`\begin{aligned}\int_0^\infty\frac{\sin x}{x}\,dx&=\frac\pi2\\[3pt]\int_0^\infty\cos(x^2)\,dx&=\sqrt{\frac\pi8}\end{aligned}`
      }
    ],
    note: String.raw`前四个绝对收敛。最后两个条件收敛（conditional convergence），取绝对值后发散。让上限 \(R\) 任意趋于无穷，积分都趋于同一个数，无须指定对称截法。参看追问 22 和追问 37。振荡积分的精确值可查 NIST 的<a href="https://dlmf.nist.gov/6.2#E10" target="_blank" rel="noopener">正弦积分</a>与<a href="https://dlmf.nist.gov/7.2#iii" target="_blank" rel="noopener">菲涅耳积分</a>。`
  }
);

(() => {
  'use strict';
  window.inquiryArt ||= {};

  function element(name, attrs, content) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    if (content !== undefined) el.textContent = content;
    return el;
  }

  function diagram(draw) {
    return (step = 3) => {
      const figure = document.createElement('figure');
      figure.className = 'ftc-art';
      const svg = element('svg', {viewBox: '0 0 368 176', role: 'img'});
      const caption = document.createElement('figcaption');
      const path = (d, cls = 'ftc-axis') => svg.append(element('path', {d, class: cls}));
      const label = (x, y, s, cls = '', size = 17) => {
        const text = element('text', {x, y, class: cls, 'text-anchor': 'middle'}, s);
        text.style.fontSize = size+'px';
        svg.append(text);
      };
      const dot = (cx, cy, warm = false) => svg.append(element('circle', {
        cx, cy, r: 4.5, class: 'ftc-anchor' + (warm ? ' ftc-mobile-dot' : '')
      }));
      // Each curve is sampled in its own mathematical coordinates. Stop at
      // the viewport edge instead of drawing an artificial line at an asymptote.
      function graph(left, right, bottom, top) {
        const X = x => 33 + (x-left)*300/(right-left);
        const Y = y => 143 - (y-bottom)*128/(top-bottom);
        const point = (x,y) => X(x).toFixed(2)+' '+Y(y).toFixed(2);
        function trace(f, a, b) {
          const n = Math.ceil((X(b)-X(a))/1.2);
          return Array.from({length:n+1}, (_,i) => {
            const t = a+(b-a)*i/n;
            return point(t,f(t));
          }).join('L');
        }
        const curve = (f, a=left, b=right, cls='ftc-curve') => path('M'+trace(f,a,b),cls);
        const area = (f, a, b, cls='ftc-area') =>
          path('M'+point(a,0)+'L'+trace(f,a,b)+'V'+Y(0)+'Z',cls);
        function axes() {
          path('M19 '+Y(0)+'H346m-5 -4 5 4 -5 4M'+X(0)+' 154V8m-4 5 4 -5 4 5');
          label(356,Y(0)+5,'x','ftc-var');
        }
        return {X,Y,point,curve,area,axes};
      }
      const description = draw({svg,path,label,dot,graph},step);
      caption.textContent = description;
      svg.setAttribute('aria-label',description);
      figure.append(svg,caption);
      return figure;
    };
  }

  window.inquiryArt[21] = diagram(({graph,path,label,dot},step) => {
    const {X,Y,curve,area,axes} = graph(0,3,0,9);
    const c = Math.sqrt(3);
    if (step === 2) {
      axes();
      curve(x => x*x*x/3);
      curve(x => 3*x,0,3,'ftc-helper');
      curve(x => 3*x-2*c,2*c/3,3,'ftc-mobile-edge');
      dot(X(c),Y(c),true);
      label(99,32,'A(x) = x³/3');
      label(182,66,'割线');
      label(310,105,'切线','ftc-mobile-label');
      label(X(c),164,'c','ftc-var');
      path('M'+X(c)+' '+Y(c)+'V143','ftc-helper');
    } else {
      area(x => x*x,0,3);
      if (step === 3) {
        path('M33 '+Y(3)+'H333V143H33Z','ftc-change');
        path('M'+X(c)+' '+Y(3)+'V143','ftc-helper');
        label(16,Y(3)+5,'3');
        label(X(c),164,'c','ftc-var');
      }
      axes();
      curve(x => x*x);
      label(127,42,'f(x) = x²');
      if (step === 3) dot(X(c),Y(3),true);
    }
    label(23,164,'0');
    label(333,164,'3');
    return ['曲线下的面积为 9，底边长为 3。','两条直线的斜率都是 3。','橙色矩形与原曲边区域面积相等。'][step-1];
  });

  window.inquiryArt[22] = diagram(({graph,path,label},step) => {
    if (step === 3) {
      const {X,Y,curve,area,axes} = graph(0,5*Math.PI,-.35,1.05);
      const sinc = x => x === 0 ? 1 : Math.sin(x)/x;
      for (let k=0;k<5;k++) area(sinc,k*Math.PI,(k+1)*Math.PI,k%2?'ftc-change':'ftc-area');
      axes();
      curve(sinc);
      label(15,Y(1)+6,'1');
      label(211,44,'y = sin x / x');
      label(X(Math.PI),Y(0)+24,'π');
      label(X(2*Math.PI),Y(0)+23,'2π');
      return '相邻波瓣正负交替，绝对面积逐渐缩小。';
    }
    if (step === 1) {
      const {X,curve,area,axes} = graph(0,1.25,0,6);
      const f = x => 1/Math.sqrt(x);
      area(f,1/36,1);
      axes();
      curve(f,1/36,1.25);
      label(230,46,'p = 1/2');
      label(23,163,'0');
      label(X(1),164,'1');
      return '靠近 0 时函数值无界，积分仍收敛到 2。';
    }
    const {X,curve,area,axes} = graph(0,6,0,1.15);
    area(x => 1/(x*x),1,6);
    axes();
    curve(x => 1/(x*x),1,6);
    curve(x => 1/x,1,6,'ftc-helper');
    path('M165 39H193','ftc-helper');
    path('M165 67H193','ftc-curve');
    label(228,44,'p = 1');
    label(228,72,'p = 2');
    label(X(1),164,'1');
    return '实线的尾部面积有限，虚线下的面积却无限增长。';
  });

  function slopeMarks(path,X,Y,x0,dx,y0,dy,slope) {
    const k = (Y(1)-Y(0))/(X(1)-X(0));
    let marks = '';
    for (let i=0;i<=12;i++) for (let j=0;j<=6;j++) {
      const x=x0+i*dx, y=y0+j*dy;
      const m=k*slope(x,y), h=6.7/Math.hypot(1,m);
      marks+='M'+(X(x)-h)+' '+(Y(y)-m*h)+'l'+(2*h)+' '+(2*m*h);
    }
    path(marks);
  }

  window.inquiryArt[23] = diagram(({graph,path,label,dot},step) => {
    const {X,Y,axes,curve} = graph(-1.5,1.5,-1.4,1.4);
    slopeMarks(path,X,Y,-1.5,.25,-1.35,.45,(_,y)=>3*Math.cbrt(y)**2);
    axes();
    if (step>1) {
      const r=Math.cbrt(1.4);
      curve(x=>x*x*x,-r,r);
      curve(()=>0,-1.5,1.5,'ftc-mobile-edge');
      label(265,164,'y = x³');
      label(281,113,'y = 0','ftc-mobile-label');
    }
    dot(X(0),Y(0),true);
    label(X(0),166,'0');
    return ['每个短线段的中心只指定一个方向。','蓝色立方曲线和橙色水平线都是解。','在原点，两条解曲线都沿水平方向经过。'][step-1];
  });

  window.inquiryArt[24] = diagram(({graph,path,label,dot},step) => {
    const {X,Y,axes,curve} = graph(-1.6,1.6,0,3);
    if (step === 2) slopeMarks(path,X,Y,-1.5,.25,.15,.45,(_,y)=>y);
    axes();
    for (const c of [.4,1.75,1]) curve(x=>c*Math.exp(x),-1.6,Math.min(1.6,Math.log(3/c)),c===1?'ftc-curve':'ftc-curve ftc-second');
    dot(X(0),Y(1),true);
    label(X(0)+38,Y(1)+9,'(0, 1)','ftc-mobile-label');
    if (step!==2) label(90,32,'y′ = y');
    return ['改变常数，纵轴截距也随之改变。','同一高度处的短线段有相同斜率。','三条曲线中，只有深蓝色曲线通过初始点。'][step-1];
  });

  for (const id of [25,26]) {
    window.inquiryArt[id] = diagram(({graph,path,label,dot},step) => {
      const {X,Y,axes,curve} = graph(-1,3,-3,3);
      const a=Math.cbrt(4), f=x=>3/(4-x*x*x);
      axes();
      if (id===26 || step>1) path('M'+X(a)+' 10V147','ftc-helper');
      if (id===25 && step===1) slopeMarks(path,X,Y,-1,1/3,-2.7,.9,(x,y)=>(x*y)**2);
      else curve(f,-1,Math.cbrt(3));
      if (id===26 && step===2) {
        curve(()=>0,a+.04,3,'ftc-mobile-edge');
        dot(X(2),Y(0),true);
        label(294,Y(0)-12,'y = 0','ftc-mobile-label');
      } else if (id===26 || step===2) {
        curve(f,Math.cbrt(5),3,'ftc-curve ftc-second');
        if (id===26 && step===1) dot(X(2),Y(f(2)),true);
      }
      dot(X(1),Y(1),true);
      label(X(1)-28,Y(1)-14,'(1, 1)','ftc-mobile-label');
      if (id===26 || step>1) label(X(a),166,'∛4');
      label(X(0)-11,Y(0)+20,'0');
      if (id===25) return ['寻找经过初始点的解曲线。','分母为零的位置将曲线分成两支。','从初始点向右，蓝色分支在虚线左侧向上发散。'][step-1];
      return ['两段曲线各自在自己的区间内满足方程。','把右侧换成零解，左侧的曲线完全不变。','初始点无法越过虚线来决定右侧的分支。'][step-1];
    });
  }

  // Highlight the factor that changes the variable. Use real TeX layout for
  // the power and differential notation, including the superscript spacing.
  function mathBox(svg,x,y,width,expr,warm=false,size=20) {
    svg.append(element('rect',{x,y,width,height:44,rx:8,fill:warm?'#ffe8cd':'#d8eaff'}));
    const box=element('foreignObject',{x,y,width,height:44});
    const text=document.createElement('div');
    text.style.cssText='display:grid;place-items:center;height:100%;font-size:'+size+'px;color:'+(warm?'#91430d':'#113e69');
    katex.render(expr,text,{strict:'ignore'});
    box.append(text);
    svg.append(box);
  }

  window.inquiryArt[27] = diagram(({svg,path,label},step) => {
    mathBox(svg,5,12,54,'x');
    mathBox(svg,94,12,88,'u=x^3');
    mathBox(svg,217,12,146,String.raw`y=-\cos u`);
    path('M62 34h28m-6 -5 6 5 -6 5M185 34h28m-6 -5 6 5 -6 5','ftc-bound');
    label(100,88,'内层','ftc-mobile-label');
    label(265,88,'外层');
    mathBox(svg,30,104,140,step===2?'du=3x^2dx':'3x^2',true);
    mathBox(svg,198,104,140,step===3?String.raw`\sin(x^3)`:String.raw`\sin u`);
    if (step!==2) label(184,133,'×','',24);
    return ['沿箭头求导，两段变化率相乘。','橙色框就是换元时一起替换的部分。','将内外两项相乘，得到原来的被积函数。'][step-1];
  });

  window.inquiryArt[28] = diagram(({svg,path},step) => {
    const sine=step===3;
    mathBox(svg,10,15,162,sine?String.raw`1-\cos^2x`:String.raw`1-\sin^2x`);
    mathBox(svg,196,15,162,sine?String.raw`\sin x\,dx`:String.raw`\cos x\,dx`,true);
    path('M91 64v43m-5 -6 5 6 5 -6M277 64v43m-5 -6 5 6 5 -6','ftc-bound');
    mathBox(svg,10,113,162,'1-u^2');
    mathBox(svg,196,113,162,sine?'-du':'du',true);
    return sine?'取余弦作新变量，橙色部分要带负号。':'取正弦作新变量，保留一个余弦配成微分。';
  });

  window.inquiryArt[29] = diagram(({graph,path,label},step) => {
    const first=step===1, mean=first?1/8:3/8;
    const {X,Y,axes,curve,area}=graph(0,Math.PI,0,first ? .3 : 1.2);
    const f=first?x=>Math.sin(x)**2*Math.cos(x)**2:x=>Math.cos(x)**4;
    area(f,0,Math.PI);
    axes();
    curve(f);
    path('M33 '+Y(mean)+'H333','ftc-mobile-edge');
    label(16,Y(mean)+5,first?'1/8':'3/8','ftc-mobile-label',15);
    label(24,164,'0');
    label(X(Math.PI/2),164,'π/2');
    label(X(Math.PI),164,'π');
    label(184,21,first?'sin² x cos² x':'cos⁴ x');
    return '橙线的高度等于降幂后的常数项。';
  });

  window.inquiryArt[30] = diagram(({svg,path,label},step) => {
    const data = [
      [String.raw`u=\tan x`,String.raw`\sec^2 x\,dx`,String.raw`\sec^2x`],
      [String.raw`u=\sec x`,String.raw`\sec x\tan x\,dx`,String.raw`\tan^2x`],
      [String.raw`u=\cot x`,String.raw`\csc^2 x\,dx`,String.raw`\csc^2x`]
    ][step-1];
    mathBox(svg,95,5,178,data[0]);
    label(84,72,'剩余的平方');
    label(262,72,'留给微分','ftc-mobile-label');
    mathBox(svg,8,78,152,data[2]);
    mathBox(svg,166,78,192,data[1],true);
    path('M84 123v9m-4 -4 4 4 4 -4M262 123v9m-4 -4 4 4 4 -4','ftc-bound');
    label(84,158,step===2?'u² − 1':'1 + u²','ftc-var',21);
    label(262,158,step===3?'−du':'du','ftc-var ftc-mobile-label',21);
    return ['正割留一对，剩余的正割平方改用正切。','正切和正割各留一个，剩余的正切平方改用正割。','余割平方对应余切微分的相反数。'][step-1];
  });

  window.inquiryArt[31] = diagram(({svg,path,label},step) => {
    if (step === 1) {
      // A vertical section of a single-wall cup and a horizontal slice through its wall.
      path('M28 20H41L55 125H125L139 20H152L136 141H44Z','ftc-area ftc-bound');
      path('M90 10V148','ftc-helper');
      path('M34 68H47V75H35ZM133 68H146L145 75H132Z','ftc-change ftc-mobile-edge');
      path('M148 72H201m-5 -4 5 4 -5 4','ftc-axis');
      label(90,96,'内腔','',15);
      label(90,163,'实心杯底','',15);
      svg.append(element('circle',{cx:276,cy:73,r:60,class:'ftc-change ftc-mobile-edge'}));
      svg.append(element('circle',{cx:276,cy:73,r:46,fill:'white',class:'ftc-mobile-edge'}));
      path('M276 27V73H336','ftc-bound');
      label(265,51,'r','ftc-var',20);
      label(300,94,'R','ftc-var',20);
      label(276,163,'杯壁横截面','ftc-mobile-label',15);
      return '橙色圆环是这一层用到的陶瓷，白色内腔不计入用料。';
    }
    if (step === 2) {
      path('M76 121A108 108 0 0 1 292 121Z','ftc-area ftc-bound');
      path('M184 121V13M172 121V109H184','ftc-axis ftc-mobile-edge');
      path('M76 132V144M292 132V144M76 138H292','ftc-axis');
      label(221,73,'s(x) / 2','ftc-var ftc-mobile-label',21);
      label(184,163,'s(x)','ftc-var',21);
      return '半圆的直径等于路面宽度，高度只有宽度的一半。';
    }
    [6,8,10].forEach((width,i) => {
      const center = [52,158,288][i], r = width*6.5;
      path('M'+(center-r)+' 111a'+r+' '+r+' 0 0 1 '+2*r+' 0Z','ftc-area ftc-bound');
      path('M'+(center-r)+' 111h'+2*r,'ftc-axis ftc-mobile-edge');
      label(center,96,width+' m','ftc-mobile-label',16);
      label(center,140,['入口','50 m 处','出口'][i],'',15);
      label(center,99-r,(width*width/8)+'π m²','',16);
    });
    return '宽度每增加 2 米，半圆的面积分别增加 3.5π 和 4.5π 平方米。';
  });

  window.inquiryArt[32] = diagram(({svg,path,label},step) => {
    const swap=step===1;
    const rows = [
      ['x^2','x\\,dx','u','\\tfrac12\\,du'],
      ['u=x','dv=\\sin x\\,dx','du=dx','v=-\\cos x'],
      ['du=dx','v=-\\cos x','-v\\,du=\\cos x\\,dx']
    ][step-1];
    mathBox(svg,8,6,159,rows[0]);
    mathBox(svg,187,6,173,rows[1],true);
    if (step===3) {
      path('M86 55L175 111m-9 0 9 0 -4 -8M273 55L188 111m9 0 -9 0 4 -8','ftc-bound');
      mathBox(svg,64,118,240,rows[2]);
    } else {
      path('M86 55v53m-5 -7 5 7 5 -7M273 55v53m-5 -7 5 7 5 -7','ftc-bound');
      label(180,88,swap?'换元':'求导　　积分');
      mathBox(svg,8,116,159,rows[2]);
      mathBox(svg,187,116,173,rows[3],true);
    }
    return ['内层函数与微分一起换。','一个因子求导，另一个因子积分。','两个负号抵消，留下一个简单的余弦积分。'][step-1];
  });

  window.inquiryArt[33] = diagram(({svg,label,path},step) => {
    const letters=['I','L','A','T','E'];
    const terms=['反','对','幂','三','指'];
    const pick=step===1?-1:step===2?2:1;
    letters.forEach((letter,i) => {
      const x=42+71*i, warm=i===pick;
      svg.append(element('rect',{x:x-28,y:6,width:56,height:68,rx:8,fill:warm?'#ffe8cd':'#d8eaff'}));
      label(x,33,terms[i],warm?'ftc-mobile-label':'',22);
      label(x,63,letter,warm?'ftc-mobile-label':'',20);
    });
    if (step===1) {
      path('M20 97H348m-7 -5 7 5 -7 5','ftc-bound');
      label(184,139,'优先尝试左侧因子作 u');
    } else {
      mathBox(svg,15,102,150,step===2?'u=x':'u=\\ln x',true);
      mathBox(svg,179,102,172,step===2?'dv=\\sin x\\,dx':'dv=1\\,dx');
    }
    return ['LIATE 的前两项是对数、反三角。','幂在三角之前，先试对 x 求导。','补上因子 1，就有了可以积分的部分。'][step-1];
  });

  window.inquiryArt[34] = diagram(({path,label},step) => {
    label(60,21,'符号');
    label(139,21,'求导');
    label(298,21,'积分');
    path('M23 30H345');
    const left=['x²','2x','2','0'];
    for (let i=0;i<=step;i++) {
      const y=54+36*i, active=i===step-1, warm=i%2?'ftc-mobile-label':'';
      label(60,y,i%2?'−':'+',warm,22);
      label(139,y,left[i],'ftc-var',22);
      label(298,y,'eˣ','ftc-var',22);
      if (i<step) {
        path('M165 '+(y-6)+'l105 33m-9 2 9 -2 -6 -7',active?'ftc-bound ftc-mobile-edge':'ftc-bound');
      } else {
        path('M165 '+(y-6)+'H270','ftc-helper');
      }
    }
    return ['橙色斜线给出第一项。虚线上的两项相乘，留在积分号里。','第二条斜线取负号。虚线上的乘积还要积分，取正号。','三条斜线依次取正、负、正。最后一行的乘积为零。'][step-1];
  });

  window.inquiryArt[35] = diagram(({svg,path,label},step) => {
    if (step===3) {
      label(87,25,'上限');
      label(281,25,'下限','ftc-mobile-label');
      mathBox(svg,9,40,155,'F(e)=\\tfrac{4e^5}{25}');
      mathBox(svg,204,40,155,'F(1)=-\\tfrac1{25}',true);
      label(184,69,'−','',24);
      path('M87 89L165 120m-8 2 8 -2 -4 -7M281 89L203 120m8 2 -8 -2 4 -7','ftc-bound');
      mathBox(svg,76,129,216,'\\tfrac{4e^5}{25}+\\tfrac1{25}');
      return '下限值为负，减去它就变成加法。';
    }
    label(90,20,'求导');
    label(278,20,'积分');
    mathBox(svg,15,30,150,'\\ln x');
    mathBox(svg,203,30,150,'x^4');
    mathBox(svg,15,119,150,'1/x',step===2);
    mathBox(svg,203,119,150,'x^5/5',step===2);
    path('M90 79v35m-5 -7 5 7 5 -7M278 79v35m-5 -7 5 7 5 -7','ftc-bound');
    if (step===2) {
      path('M169 62l30 57m-7 -4 7 4 1 -8','ftc-bound ftc-mobile-edge');
      path('M169 141H199','ftc-helper');
    }
    return step===1?'对数求导后只剩一个倒数。':'斜线取乘积，虚线上的两个因子相乘后再积分。';
  });

  window.inquiryArt[36] = (step = 3) => {
    const render = diagram(({graph, label, path, dot}, ratio) => {
      const {X, Y, curve, area, axes} = graph(-1, 1, -6.6, 6.6);
      const f = x => 1 / x;
      const e = 0.17, a = ratio > 0 ? 2*e : e, b = ratio < 0 ? 2*e : e;
      const cut = Math.max(a, b);
      area(f, -1, -cut);
      area(f, cut, 1);
      if (a < cut) area(f, -cut, -a, 'ftc-change');
      if (b < cut) area(f, b, cut, 'ftc-change');
      axes();
      curve(f, -1, -1/6.6);
      curve(f, 1/6.6, 1);
      [-1, -a, b, 1].forEach(x => {
        path('M'+X(x)+' '+Y(0)+'V'+Y(f(x)), 'ftc-bound');
      });
      if (ratio) {
        const x = ratio*cut;
        path('M'+X(x)+' '+Y(0)+'V'+Y(f(x)), 'ftc-helper');
      }
      label(X(-1),Y(0)-10,'−1');
      label(X(1),Y(0)+21,'1');
      label(X(-a),Y(0)-10,step===3?'−a':ratio?'−2ε':'−ε','ftc-var');
      label(X(b),Y(0)+21,step===3?'b':'ε','ftc-var');
      label(68,28,'y = 1/x','ftc-var',20);
      const sum = ratio === 0 ? '0' : ratio > 0 ? 'ln 2' : '−ln 2';
      label(284,143,'S = '+sum,ratio?'ftc-mobile-label':'',21);
      if (ratio) {
        const sign = Math.sign(ratio);
        const u = sign*1.42*e;
        path('M'+X(u)+' '+Y(f(u)/2)+'l'+(46*sign)+' '+(-36*sign)+'h'+(18*sign),'ftc-bound ftc-mobile-edge');
        label(183+sign*126,sign>0?24:147,sign>0?'+ln 2':'−ln 2','ftc-mobile-label',18);
      }
      return ratio === 0 ? '两块蓝色区域的有向面积正好抵消。'
        : ratio > 0 ? '右侧多出橙色区域，贡献为正。' : '左侧多出橙色区域，贡献为负。';
    });
    const figure = render(step===1 ? 0 : 1);
    if (step!==3) return figure;
    const controls = document.createElement('div');
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label','比较两侧的截断距离');
    controls.style.cssText='display:flex;gap:5px;margin-top:5px';
    const caption = figure.querySelector('figcaption');
    caption.setAttribute('aria-live','polite');
    function select(ratio) {
      const next = render(ratio);
      figure.querySelector('svg').replaceWith(next.querySelector('svg'));
      caption.textContent = next.querySelector('figcaption').textContent;
      for (const button of controls.children) {
        const chosen = Number(button.value)===ratio;
        button.setAttribute('aria-pressed',String(chosen));
        button.style.backgroundColor = chosen ? '#1d5ac2' : 'white';
        button.style.color = chosen ? 'white' : '#113e69';
      }
    }
    ['b = 2a','a = b','a = 2b'].forEach((text,i) => {
      const button = document.createElement('button');
      button.type='button';
      button.value=String(i-1);
      button.textContent=text;
      button.style.cssText='flex:1;padding:4px;white-space:nowrap;font:italic 17px Georgia,serif;border:1px solid #b6d2eb';
      button.onclick=()=>select(i-1);
      controls.append(button);
    });
    figure.append(controls);
    select(1);
    return figure;
  };

  window.inquiryArt[37] = (step = 3) => {
    if (step === 1) return window.inquiryArt[36](1);
    if (step === 2) return diagram(({graph, path, label}) => {
      const {X,Y,axes,area,curve} = graph(0,1.12,0,11);
      const f = x => 1/x;
      area(f,.1,1,'ftc-change');
      axes();
      curve(f,1/11,1.12);
      for (const x of [.1,1]) path('M'+X(x)+' '+Y(0)+'V'+Y(f(x)),'ftc-bound');
      label(X(.1),164,'0.1');
      label(X(1),164,'1');
      label(144,34,'y = 1/x','ftc-var',20);
      path('M'+X(.2)+' '+Y(3.5)+'L178 71H201','ftc-bound ftc-mobile-edge');
      label(258,77,'ln 10 ≈ 2.303','ftc-mobile-label',18);
      return '把宽度缩到十分之一，高度变成十倍，面积不变。';
    })();

    // Compare the two integrals on the same shrinking interval, on a linear scale.
    const superscript = n => String(n).replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]);
    const render = diagram(({path,label}, k) => {
      const a = 1.5 * (1 - 10**(-2/3)) * 10**(-2*k/3);
      const exp = Math.floor(Math.log10(a));
      const amount = a >= .001 ? a.toFixed(4)
        : (a/10**exp).toFixed(2)+' × 10⁻'+superscript(-exp);
      const bar = (y,w,cls) => path('M26 '+y+'h'+w+'v20H26Z',cls);
      const interval = '[10⁻'+superscript(k+1)+', '+(k ? '10⁻'+superscript(k) : '1')+']';
      label(184,24,interval,'',22);
      label(52,58,'1/x','ftc-mobile-label',21);
      label(268,58,'ln 10 ≈ 2.303','ftc-mobile-label',18);
      bar(68,316,'ftc-change');
      label(55,122,'1/∛x','ftc-var',21);
      label(268,122,'≈ '+amount,'',18);
      bar(132,316*a/Math.LN10,'ftc-area');
      return '拖动滑块，比较同一小段上两条曲线下的面积。';
    });
    const figure = render(1);
    const control = document.createElement('label');
    control.className = 'ftc-drag';
    const input = document.createElement('input');
    Object.assign(input,{type:'range',min:'0',max:'100',step:'1',value:'1'});
    input.dataset.stepOnly = 'true';
    input.setAttribute('aria-label','右端点为十的负几次方');
    function update() {
      const next = render(Number(input.value));
      const svg = next.querySelector('svg');
      const values = Array.from(svg.querySelectorAll('text'), t => t.textContent).join(' ');
      svg.setAttribute('aria-label',values);
      input.setAttribute('aria-valuetext',values);
      figure.querySelector('svg').replaceWith(svg);
    }
    input.addEventListener('input',update);
    control.append(input);
    figure.append(control);
    update();
    return figure;
  };

  window.inquiryArt[38] = diagram(({graph, label},step) => {
    if (step === 1) {
      const {X,axes,curve,area} = graph(-1.1,1.1,0,4.5);
      const f = x => 1/Math.sqrt(1-x*x);
      const edge = Math.sqrt(1-1/4.5**2);
      area(f,-edge,0);
      area(f,0,edge,'ftc-change');
      axes();
      curve(f,-edge,edge);
      for (const s of [-1,1]) {
        label(X(s),164,s<0?'−1':'1');
        label(X(s*.52),80,'π/2',s<0?'':'ftc-mobile-label',22);
      }
      return '反正弦的导函数在两端无界，每半边面积都是 π/2。';
    }
    if (step === 2) {
      const {X,axes,curve,area} = graph(-3,3,0,1.12);
      const f = x => Math.exp(-x*x);
      area(f,-3,-1,'ftc-change');
      area(f,-1,1);
      area(f,1,3,'ftc-change');
      axes();
      curve(f);
      label(83,38,'y = e⁻ˣ²','ftc-var',20);
      label(X(-1),164,'−1');
      label(X(1),164,'1');
      return '高斯曲线的尾部越往外衰减得越快。';
    }
    const end = Math.sqrt(10.5*Math.PI);
    const {axes,curve,area} = graph(0,end,-1.14,1.14);
    const f = x => Math.cos(x*x);
    for (let k=0; k<=10; k++) {
      const a = k ? Math.sqrt((k-.5)*Math.PI) : 0;
      area(f,a,Math.sqrt((k+.5)*Math.PI),k%2?'ftc-change':'ftc-area');
    }
    axes();
    curve(f);
    label(94,161,'y = cos(x²)','ftc-var',18);
    return '菲涅耳积分的振幅始终是 1，每一瓣却越来越窄。';
  });
})();
