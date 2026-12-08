# EquRental design diagrams (SRS v1.2)

Sources are in `src/`. Render with PlantUML and Graphviz:

```
cd src
plantuml -tpng -o .. *.puml && plantuml -tsvg -o .. *.puml
for f in *.dot; do dot -Tpng $f -o ../${f%.dot}.png; dot -Tsvg $f -o ../${f%.dot}.svg; done
python3 14_gantt.py && mv 14_gantt.* ..
```

| File | Notation | SRS v1.2 figure |
| --- | --- | --- |
| 14_gantt | Gantt chart (syllabus weeks, finish-to-start dependencies, milestones) | Fig. 2 |
| 13_context | System context | Fig. 3 |
| 01_use_case | UML 2.5 use-case diagram | Fig. 4 |
| 04_seq_uc1 | UML sequence diagram, UC-1 Rent Equipment | Fig. 5 |
| 07_state_equipment | UML state machine, Equipment.status | Fig. 6 |
| 06_activity_uc2 | UML activity diagram, UC-2 Return Equipment | Fig. 7 |
| 05_ssd_uc2 | System sequence diagram, UC-2 | Fig. 8 |
| 08_dfd_level0 | Yourdon/DeMarco DFD level 0 (context) | Fig. 9 |
| 09_dfd_level1 | Yourdon/DeMarco DFD level 1 | Fig. 10 |
| 10_component | UML component diagram | Fig. 11 |
| 11_deployment | UML deployment diagram | Fig. 12 |
| 02_class_domain | UML domain class diagram (prisma/schema.prisma) | Fig. 13 |
| 03_class_services | UML class diagram, service and repository layers | Fig. 14 |
| 12_er_crowsfoot | Crow's-foot ER diagram | Fig. 15 |
