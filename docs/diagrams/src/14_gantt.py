import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch
plt.rcParams["font.family"]="DejaVu Sans"
# Weeks from SRS v1.1 Figure 1 (midterm deck slide 12 + syllabus weekly plan). [TEAM: confirm]
T=[("T1","Requirements: Labs 1-4 (market study, personas,\nstories, SMART requirements, use cases, UML)",1,6,"weeks not recorded"),
   ("T2","Design: UML and database (Project P1)",7,8,""),
   ("T3","Implementation (Project 2)",9,14,"start after P1 inferred"),
   ("T4","Research paper",11,12,""),
   ("T5","Testing, report and final presentation",15,16,"")]
M=[("M1","Midterm requirements discussion (held 13 Oct 2026)",6),("M2","Research paper due (7 Nov 2026)",11),
   ("M3","Final Project due (8 Dec 2026, 23:59)",15),("M4","Final presentation (9 Dec 2026; syllabus W15)",15)]
DEP=[("T1","T2"),("T2","T3"),("T3","T5")]
fig,ax=plt.subplots(figsize=(13,5.6),dpi=200)
rows=[t[0] for t in T]+[m[0] for m in M]
y={r:i for i,r in enumerate(rows)}
for k,n,s,e,note in T:
    hatch="///" if note=="weeks not recorded" else None
    ax.barh(y[k],e-s+1,left=s,height=0.5,color="#FFFFFF" if hatch else "#4B5563",edgecolor="#1F2937",hatch=hatch,linewidth=1)
    if note: ax.text(e+1.1,y[k],note,va="center",fontsize=8,color="#6B7280",style="italic")
for k,n,w in M:
    ax.plot(w+0.5,y[k],marker="D",markersize=9,color="#1F2937")
for a,b in DEP:
    ta=[t for t in T if t[0]==a][0]; tb=[t for t in T if t[0]==b][0]
    ax.add_patch(FancyArrowPatch((ta[3]+1,y[a]+0.25),(tb[2],y[b]-0.25),connectionstyle="angle,angleA=-90,angleB=180,rad=0",arrowstyle="-|>",mutation_scale=10,color="#374151",lw=1))
labels=[f"{t[0]}  {t[1]}" for t in T]+[f"{m[0]}  {m[1]}" for m in M]
ax.set_yticks(range(len(rows))); ax.set_yticklabels(labels,fontsize=8.5); ax.invert_yaxis()
ax.set_xlim(1,17.5); ax.set_xticks([w+0.5 for w in range(1,17)]); ax.set_xticklabels([f"W{w}" for w in range(1,17)],fontsize=8)
ax.set_xlabel("CS 3151 syllabus week (start of semester = W1)",fontsize=9)
ax.grid(axis="x",lw=0.4,color="#D1D5DB"); ax.set_axisbelow(True)
for sp in ["top","right"]: ax.spines[sp].set_visible(False)
ax.set_title("EquRental - Project Schedule (Gantt): tasks, finish-to-start dependencies and milestones",fontsize=12,loc="left",color="#111827")
fig.text(0.01,0.01,"Solid bars: team plan, midterm deck slide 12. Hatched: completed before the midterm, weeks not recorded. Arrows: finish-to-start dependencies. "
 "Diamonds: milestones at the planned week on slide 12; actual dates from SRS Section 5.3. Bars include start and end week. [TEAM: confirm the phase weeks, the implementation start week and the week numbers of the dated milestones]",fontsize=7.5,color="#374151",wrap=True)
plt.tight_layout(rect=(0,0.05,1,1))
for ext in ("png","svg"): plt.savefig(f"14_gantt.{ext}",metadata=({"Software":None} if ext=="png" else {"Creator":None}))
