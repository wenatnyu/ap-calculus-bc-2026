// Shared across both editions. IDs match the course-wide inquiry catalogue.
window.ftcInquiries.push(
  {
    id: 12,
    title: String.raw`积分下限为什么写成 \(a\)，不直接写成 \(0\)？`,
    short: String.raw`下限一定要是 \(0\) 吗？`,
    brief: String.raw`下限（lower limit）指定从哪里开始累积。只要 \(f\) 在所用区间上连续，就能任选其中一个固定点。换起点只会改变累积函数的常数项。`,
    steps: [
      {
        title: '选一个起点',
        text: String.raw`设 \(f\) 在一个区间上连续。从区间内的 \(a\) 出发，把走到 \(x\) 为止的有向面积记为 \(F_a(x)\)。在起点，累积量恰好为零。`,
        math: String.raw`F_a(x)=\int_a^x f(t)\,dt`
      },
      {
        title: '换起点，比较面积',
        text: String.raw`把起点改成同一区间内的 \(b\)。无论终点 \(x\) 在哪里，两次计算相差的都是从 \(a\) 到 \(b\) 的那段有向面积。`,
        math: String.raw`F_b(x)=F_a(x)-\int_a^b f(t)\,dt`
      },
      {
        title: '比较变化率',
        text: String.raw`两条累积曲线只相差一个固定的竖直位移。对 \(x\) 求导时，固定值的导数为零，因此两条曲线在同一横坐标处的斜率相同。`,
        math: String.raw`F_b'(x)=F_a'(x)=f(x)`
      }
    ],
    note: String.raw`取 \(f(t)=1/t\)，考虑 \(x>0\)。从 \(1\) 开始积分就得到 \(\ln x\)，若从 \(0\) 开始，积分会发散。`
  },
  {
    id: 13,
    title: String.raw`上限已经是 \(x\)，为什么积分里写 \(f(t)\,dt\)？`,
    short: String.raw`为什么用 \(t\) 积分？`,
    brief: String.raw`上限 \(x\) 决定算到哪里，积分变量 \(t\) 标记沿途的位置。算 \(F(2)\) 时，只要把终点换成 \(2\)，沿途各处的高度仍然由 \(f(t)\) 给出。`,
    steps: [
      {
        title: '先固定终点',
        text: String.raw`看累积函数 \(F(x)=\int_0^x t^2\,dt\)。取 \(x=2\) 时，区间的右端点就定下来了，区间内每一条窄条仍有自己的高度。`,
        math: String.raw`F(2)=\int_0^2 t^2\,dt=\frac83`
      },
      {
        title: '给沿途的位置改名',
        text: String.raw`积分变量也叫哑变量（dummy variable）。把 \(t\) 和 \(dt\) 一起换成 \(u\) 和 \(du\)，每个位置的高度都没变，终点也没变。`,
        math: String.raw`\int_0^x t^2\,dt=\int_0^x u^2\,du`
      },
      {
        title: '看看混用的风险',
        text: String.raw`假如把终点 \(2\) 也代入每条窄条的高度，就会把所有高度都当成 \(2^2\)。这样求出的是一个宽为 \(2\)、高为 \(4\) 的矩形面积。`,
        math: String.raw`\int_0^2 2^2\,dt=8\ne\frac83`
      }
    ],
    note: String.raw`\(\int_0^x f(x)\,dx\) 可按内外作用范围来解读，但同一个字母承担两种角色，容易在代值时混淆。固定上下限时写 \(\int_0^2 f(x)\,dx\) 完全自然。`
  },
  {
    id: 14,
    title: String.raw`知道 \(f(x)\) 的表达式，就能唯一确定 \(F(x)\) 吗？`,
    short: String.raw`给定 \(f\)，\(F\) 唯一吗？`,
    brief: String.raw`只给 \(F'=f\)，在一个区间上还差一个常数。若另给 \(F(x)=\int_a^x f(t)\,dt\)，固定下限就给出了初值 \(F(a)=0\)，从而唯一确定 \(F\)。`,
    steps: [
      {
        title: '只知道斜率',
        text: String.raw`例如 \(f(x)=2x\)。满足 \(F'=f\) 的每一条曲线都是抛物线。把曲线上下平移，斜率仍然一样，所以有无穷多个原函数（antiderivatives）。`,
        math: String.raw`F(x)=x^2+C`
      },
      {
        title: '读出隐含的初值',
        text: String.raw`现在给出 \(F(x)=\int_3^x 2t\,dt\)。令 \(x=3\)，上下限重合，有向面积为零。这就指定了抛物线必须经过的一个点 \((3,0)\)。`,
        math: String.raw`F(3)=\int_3^3 2t\,dt=0`
      },
      {
        title: '定下唯一一条曲线',
        text: String.raw`将初值代回原函数得 \(9+C=0\)，所以 \(C=-9\)。检查结果时，看它的导数是否为 \(2x\)，再看它在 \(3\) 处是否为零。`,
        math: String.raw`F(x)=x^2-9`
      }
    ],
    note: String.raw`唯一确定一个函数和把它写成初等函数是两件事。即使没有初等原函数，给定连续的 \(f\) 和固定下限，累积函数仍然唯一。`
  },
  {
    id: 15,
    title: String.raw`积分上限变成 \(g(x)\)，为什么求导还要乘 \(g'(x)\)？`,
    short: String.raw`为什么还要乘 \(g'(x)\)？`,
    brief: String.raw`有向面积的变化率等于边界处的高度乘以边界移动的速度。上限为 \(x\) 时，速度是 \(1\)。上限为 \(g(x)\) 时，速度是 \(g'(x)\)，往左移动时它取负值。`,
    steps: [
      {
        title: '先让上限自己移动',
        text: String.raw`设 \(A(u)=\int_a^u f(t)\,dt\)，其中 \(f\) 连续。上限移动一小段 \(\Delta u\)，有向面积的变化量约等于边界处的高度乘以这段有向宽度。`,
        math: String.raw`\Delta A\approx f(u)\,\Delta u`
      },
      {
        title: '分清两种移动量',
        text: String.raw`取 \(u=g(x)\)。若 \(g(x)=x^2\)，当 \(x\) 从 \(2\) 增至 \(2.01\)，上限从 \(4\) 增至 \(4.0401\)。新添窄条的宽度是 \(0.0401\)，约为 \(\Delta x\) 的四倍。`,
        math: String.raw`\Delta u=g(x+\Delta x)-g(x)`
      },
      {
        title: '用链式法则写出等式',
        text: String.raw`微积分基本定理给出 \(A'(u)=f(u)\)。若 \(g\) 可导，对复合函数 \(F(x)=A(g(x))\) 用链式法则（chain rule），就得到精确的瞬时变化率。`,
        math: String.raw`\begin{aligned} F'(x)&=A'(g(x))\,g'(x)\\ &=f(g(x))\,g'(x) \end{aligned}`
      }
    ],
    note: String.raw`取 \(f(t)=1\) 试一试。此时 \(F(x)=g(x)-a\)，面积的变化率恰好就是 \(g'(x)\)。`
  },
  {
    id: 16,
    title: String.raw`正弦积分这道题，除了求导，还能直接写出 \(F(x)\) 吗？`,
    short: String.raw`能直接求出 \(F(x)\) 吗？`,
    brief: String.raw`可以。对 \(F(x)=\int_{\pi/2}^{x^3}\sin t\,dt\)，把上下限代入原函数 \(-\cos t\)。下限项恰好为零，得到 \(F(x)=-\cos(x^3)\)。对它求导还能核对原题的答案。`,
    steps: [
      {
        title: '先对积分变量求原函数',
        text: String.raw`题目要求计算 \(F'(x)\)。我们多做一步，先求 \(F(x)\)。固定 \(x\) 后，上限（upper limit）\(x^3\) 就是一个数，积分变量是 \(t\)。`,
        math: String.raw`F(x)=\int_{\pi/2}^{x^3}\sin t\,dt`
      },
      {
        title: '代入上下限',
        text: String.raw`因为 \(\frac{d}{dt}(-\cos t)=\sin t\)，可选 \(-\cos t\) 作原函数。先代上限再减去下限的值，注意两个负号相消。`,
        math: String.raw`\begin{aligned} F(x)&=-\cos(x^3)+\cos(\pi/2)\\ &=-\cos(x^3) \end{aligned}`
      },
      {
        title: '求导核对原题',
        text: String.raw`现在对 \(x\) 求导。外层的负余弦求导得到正弦，再乘内层 \(x^3\) 的导数。结果与直接用变上限积分求导公式一致。`,
        math: String.raw`F'(x)=3x^2\sin(x^3)`
      }
    ],
    note: String.raw`下限项为零是因为 \(\cos(\pi/2)=0\)。若把下限改为 \(0\)，函数值会增加 \(1\)，导数仍然相同。`
  },
  {
    id: 17,
    title: String.raw`代入积分上下限时，方括号里可以写 \(+C\) 吗？`,
    short: String.raw`方括号里能加 \(C\) 吗？`,
    brief: String.raw`可以。对 \(\int_{\pi/2}^{x^3}\sin t\,dt\)，上下限必须代入同一个原函数。方括号内的 \(C\) 会出现两次，相减后抵消，最后的结果不再加 \(C\)。`,
    steps: [
      {
        title: '选定一个原函数',
        text: String.raw`计算 \(F(x)=\int_{\pi/2}^{x^3}\sin t\,dt\) 时，可以任选积分常数（constant of integration）\(C\)。无论选哪个常数，\(-\cos t+C\) 对 \(t\) 求导都得到 \(\sin t\)。`,
        math: String.raw`F(x)=\bigl[-\cos t+C\bigr]_{\pi/2}^{x^3}`
      },
      {
        title: '下限连同常数一起减',
        text: String.raw`记选好的原函数为 \(H\)。上限和下限都代入这个 \(H\)。做减法时，下限对应的整项都要放在括号里，包括它的常数。`,
        math: String.raw`\begin{aligned} H(x^3)&=-\cos(x^3)+C\\ H(\pi/2)&=0+C \end{aligned}`
      },
      {
        title: '看常数如何抵消',
        text: String.raw`计算 \(H(x^3)-H(\pi/2)\)，两项里共有的 \(C\) 恰好相消。把原函数整体平移，两处函数值的差也不会改变。`,
        math: String.raw`\begin{aligned} F(x)&=(-\cos(x^3)+C)-C\\ &=-\cos(x^3) \end{aligned}`
      }
    ],
    note: String.raw`定积分结果后再写一个任意的 \(+C\) 会破坏题设。例如当 \(x^3=\pi/2\) 时，原积分的值必须等于零。`
  },
  {
    id: 18,
    title: String.raw`从 \(F'(x)\) 反推 \(F(x)\)，怎样用积分下限确定 \(C\)？`,
    short: String.raw`下限怎样确定 \(C\)？`,
    brief: String.raw`先找一个让上下限相等的输入值。令上限 \(x^3\) 等于下限 \(\pi/2\)，得到 \(x_0=\sqrt[3]{\pi/2}\)。此时 \(F(x_0)=0\)。代入 \(F(x)=-\cos(x^3)+C\)，可得 \(C=0\)。`,
    steps: [
      {
        title: '保留积分常数',
        text: String.raw`原题给出 \(F(x)=\int_{\pi/2}^{x^3}\sin t\,dt\)。若从 \(F'(x)=3x^2\sin(x^3)\) 反过来积分，令 \(u=x^3\)，得到一族原函数。此时还没用到原题的下限。`,
        math: String.raw`F(x)=-\cos(x^3)+C`
      },
      {
        title: '找到面积为零的点',
        text: String.raw`要让上下限重合，需解 \(x^3=\pi/2\)。记这个解为 \(x_0\)。此时积分区间的宽度为零，因而得到一个初始条件（initial condition）。`,
        math: String.raw`x_0=\sqrt[3]{\pi/2},\qquad F(x_0)=0`
      },
      {
        title: '代回原函数',
        text: String.raw`将 \(x_0\) 代入第一步的式子。由于 \(x_0^3=\pi/2\)，余弦项正好等于零，因此满足原题的函数就是 \(F(x)=-\cos(x^3)\)。`,
        math: String.raw`0=-\cos(\pi/2)+C=C`
      }
    ],
    note: String.raw`直接令 \(x=\pi/2\) 会把上限变成 \((\pi/2)^3\)。一般地，若上限为 \(g(x)\)、下限为 \(a\)，先看能否解出 \(g(x_0)=a\)。`
  },
  {
    id: 19,
    title: String.raw`写不出初等原函数，为什么仍能用 FTC 求 \(F'(x)\)？`,
    short: '没有初等原函数怎么办？',
    brief: String.raw`微积分基本定理（FTC）让我们用边界处的函数值求变化率。即使 \(\sin(t^2)\) 没有初等原函数，只要它连续且上限可导，就能直接对这个累积函数求导。`,
    steps: [
      {
        title: '把正弦题稍作变化',
        text: String.raw`保留原题的上下限，将 \(\sin t\) 改成 \(\sin(t^2)\)。后者在实数轴上连续，每个有限区间上的积分都有确定的值。`,
        math: String.raw`F(x)=\int_{\pi/2}^{x^3}\sin(t^2)\,dt`
      },
      {
        title: '先看上限处的高度',
        text: String.raw`把积分上限暂记为 \(u\)，定义 \(A(u)=\int_{\pi/2}^u\sin(t^2)\,dt\)。由 FTC 可直接写出 \(A'(u)\)，这一步无需先求出 \(A(u)\) 的初等表达式。`,
        math: String.raw`A'(u)=\sin(u^2)`
      },
      {
        title: '再乘上限的导数',
        text: String.raw`将 \(u=x^3\) 代回，得到 \(F(x)=A(x^3)\)。先把 \(x^3\) 代入 \(A'\)，再乘以 \(3x^2\)。这里的平方作用于整个 \(x^3\)。`,
        math: String.raw`F'(x)=3x^2\sin(x^6)`
      }
    ],
    note: String.raw`第二步的 \(A\) 就是一个原函数，只是无法用初等函数（elementary functions）表示。别把 \(\sin(t^2)\) 与可以用二倍角公式降幂的 \(\sin^2 t\) 混淆。`
  },
  {
    id: 20,
    title: String.raw`上限是一般的 \(g(x)\) 时，怎样把 \(F(x)\) 写成不含积分号的式子？`,
    short: '怎样去掉积分号？',
    brief: String.raw`若能写出被积函数的一个原函数 \(H\)，就可以先把上限 \(g(x)\) 代入 \(H\)，再减去固定的 \(H(a)\)。得到的 \(F(x)\) 是一个复合函数减去一个常数。`,
    steps: [
      {
        title: '把上限当作终点',
        text: String.raw`设被积函数（integrand）\(f\) 连续且 \(H'=f\)。对给定的 \(x\)，\(g(x)\) 就是一个确定的终点。把两个端点分别代入 \(H\)，用微积分基本定理计算。`,
        math: String.raw`\int_a^{g(x)} f(t)\,dt=H(g(x))-H(a)`
      },
      {
        title: '代入多项式例子',
        text: String.raw`取 \(F(x)=\int_1^{x^2}(2+t)\,dt\)。选取原函数 \(H(t)=2t+t^2/2\)。上限是 \(x^2\)，所以第二项中的 \(t^2\) 会变成 \(x^4\)。`,
        math: String.raw`H(x^2)=2x^2+\frac{x^4}{2}`
      },
      {
        title: '减去起点处的值',
        text: String.raw`计算 \(H(1)=5/2\)，从上一步的结果中减去它。取 \(x=1\) 或 \(x=-1\) 检查，两种情况下上下限都相等，结果也都为零。`,
        math: String.raw`F(x)=2x^2+\frac{x^4}{2}-\frac52`
      }
    ],
    note: String.raw`代入上限求函数值时，无须乘 \(g'(x)\)。对结果求导时，链式法则才带来这个因子。本例中 \(F'(x)=2x(2+x^2)\)。`
  }
);
