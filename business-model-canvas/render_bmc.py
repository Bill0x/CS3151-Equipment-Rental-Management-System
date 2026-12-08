import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
import textwrap
plt.rcParams["font.family"]="DejaVu Sans"
INK="#111827"; MID="#4B5563"; LINE="#9CA3AF"; ACC="#1F3A5F"; RED="#B91C1C"
TC="[TEAM: confirm]"
B={
"Key Partners":("Who are our key partners and suppliers? Which key activities do partners perform?",
 ["Cloud hosting and database provider","Local pilot rental shops (early adopters and references)","SME-support programmes, e.g. Monsha'at (potential) "+TC,"Payment-gateway and SMS / WhatsApp providers (future: UC-13, UC-14)"]),
"Key Activities":("What key activities do our value propositions require?",
 ["Product development and maintenance","Onboarding and data migration for shops","Bilingual customer support","Data security, backups and updates","Sales demos and marketing"]),
"Key Resources":("What key resources do our value propositions require?",
 ["Development team","EquRental web application and codebase","Rental-domain data model: availability, overdue, maintenance, balances","Cloud hosting and database","Support staff"]),
"Value Propositions":("What value do we deliver to the customer? Which problems are we solving?",
 ["HEADLINE:One bilingual counter system that ends double-bookings, forgotten returns and wrong balances.",
  "Live status of every item: available, rented, overdue, in maintenance","One active rental per item, enforced even for simultaneous bookings","Automatic overdue list with customer contact","Payments, balances and printable receipts in one place","Damage recorded at return; item blocked until repaired","Arabic and English with right-to-left layout","Affordable for SMEs"]),
"Customer Relationships":("What type of relationship does each customer segment expect?",
 ["Free trial and guided demo","Assisted onboarding","Bilingual help centre and tutorials","Regular updates driven by customer feedback"]),
"Channels":("Through which channels do our customer segments want to be reached?",
 ["Website with live demo","Direct visits and outreach to rental shops","Pilot-shop referrals","Social media","SME-support programmes and events "+TC]),
"Customer Segments":("For whom are we creating value? Who are our most important customers?",
 ["Construction-equipment rental SMEs (generators, excavators, compressors, lifts, scaffolding)","Event-equipment rental SMEs","Tool-rental shops","Initial focus: Jeddah and Riyadh "+TC,"Users: owners and counter clerks; their customers use the public catalog","Number of target shops: "+TC]),
"Cost Structure":("What are the most important costs inherent in our business model?",
 ["Software development and maintenance","Hosting, database, storage and domain","Customer support and marketing","Payment-processing and SMS / WhatsApp fees (when added)"]),
"Revenue Streams":("For what value are our customers really willing to pay? How?",
 ["SaaS subscription per shop, billed monthly or annually","Tiers: Basic / Standard / Premium (pricing TBD) "+TC,"Optional setup and data-migration fee","Willingness to pay not yet validated: paid pilot planned (SRS 1.3)"]),
}
W,H=23.39,16.54  # A2 landscape inches
fig=plt.figure(figsize=(W,H),dpi=100); ax=fig.add_axes([0,0,1,1]); ax.set_xlim(0,W); ax.set_ylim(0,H); ax.axis("off")
m=0.55; top=H-2.1; bot=1.0; cw=(W-2*m)/5
uh=(top-bot)*0.70; lh=(top-bot)-uh; ymid=bot+lh
# Title block
ax.text(m,H-0.75,"The Business Model Canvas",fontsize=30,fontweight="bold",color=INK,va="center")
ax.text(m,H-1.35,"Equ",fontsize=24,fontweight="bold",color=ACC,va="center")
ax.text(m+0.70,H-1.35,"Rental",fontsize=24,color=INK,va="center")
ax.text(m+2.45,H-1.35,"Equipment rental management for Saudi SMEs",fontsize=13,color=MID,va="center")
fields=[("Designed for:","EquRental"),("Designed by:","Group 8 (Alaa Alqurashi, Faisal Alburti, Hashim Alsayed)"),("Date:","Dec 2026"),("Iteration:","1")]
xs=[9.1,12.2,19.6,21.6]
for (k,v),x in zip(fields,xs):
    ax.text(x,H-0.6,k,fontsize=10,color=MID,va="center"); ax.plot([x,x+(2.9 if k!="Designed by:" else 7.1) if k not in("Date:","Iteration:") else x+1.7],[H-1.25,H-1.25],color=LINE,lw=0.8)
    ax.text(x,H-1.05,v,fontsize=12.5 if k!="Designed by:" else 11.5,color=INK,va="center")
def box(name,x,y,w,h):
    ax.add_patch(Rectangle((x,y),w,h,fill=False,ec=INK,lw=1.4))
    q,items=B[name]
    ax.text(x+0.15,y+h-0.25,name,fontsize=15,fontweight="bold",color=INK,va="top")
    qw=int(w*10.5)
    ax.text(x+0.15,y+h-0.62,textwrap.fill(q,qw),fontsize=8.5,color=MID,va="top",style="italic")
    nq=len(textwrap.wrap(q,qw))
    cy=y+h-0.75-0.2*nq-0.15
    for it in items:
        if it.startswith("HEADLINE:"):
            t=textwrap.fill(it[9:],int(w*6.4)); ax.text(x+0.15,cy,t,fontsize=14,fontweight="bold",color=ACC,va="top")
            cy-=0.29*t.count("\n")+0.5; continue
        t=textwrap.fill(it,int(w*8.2)); n=t.count("\n")+1
        col=RED if TC in it else INK
        ax.text(x+0.15,cy,"\u2022",fontsize=12,color=INK,va="top")
        ax.text(x+0.42,cy,t,fontsize=12,color=col,va="top",linespacing=1.25)
        cy-=0.255*n+0.17
    assert cy>y+0.05, (name,cy,y)
box("Key Partners",m,ymid,cw,uh)
box("Key Activities",m+cw,ymid+uh/2,cw,uh/2)
box("Key Resources",m+cw,ymid,cw,uh/2)
box("Value Propositions",m+2*cw,ymid,cw,uh)
box("Customer Relationships",m+3*cw,ymid+uh/2,cw,uh/2)
box("Channels",m+3*cw,ymid,cw,uh/2)
box("Customer Segments",m+4*cw,ymid,cw,uh)
box("Cost Structure",m,bot,2.5*cw,lh)
box("Revenue Streams",m+2.5*cw,bot,2.5*cw,lh)
ax.text(m,0.55,"The Business Model Canvas by Strategyzer AG (strategyzer.com), CC BY-SA 3.0.",fontsize=9,color=MID)
ax.text(W-m,0.55,"Source: EquRental SRS v1.2 Section 1.3 and business-model-canvas/Business_Model_Canvas.md. Red text = assumption for team confirmation.",fontsize=9,color=MID,ha="right")
import sys
out=sys.argv[1]
fig.savefig(out+".png",dpi=200,metadata={"Software":None}); fig.savefig(out+".pdf",metadata={"Creator":None,"Producer":None,"Title":"EquRental Business Model Canvas","Author":"Group 8"})
