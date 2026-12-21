// Questions 21–31. The same discussion can be opened from multiple packets.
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
    note: String.raw`在 \(0\) 处把 \(\sin x/x\) 连续补为 \(1\)。远处每段长为 \(\pi\) 的波瓣面积绝对值递减至零，符号交替。但第 \(k\) 段 \([(k-1)\pi,k\pi]\) 的绝对面积至少为 \(2/(k\pi)\)，故它只条件收敛（conditional convergence）。两例特殊积分的精确值属于拓展。`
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
})();
