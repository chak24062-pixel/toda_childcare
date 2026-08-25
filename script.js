// ==========================================
// CSVを読み込む
// ==========================================

const csvFile = "SSDSE - SSDSE-A-2026.csv";

let data = [];
let toda = null;


// ==========================================
// ツールチップ
// ==========================================

const tooltip = d3.select("body")
    .append("div")
    .attr("class", "tooltip");


// ==========================================
// CSV読み込み
// ==========================================

d3.csv(csvFile).then(rawData => {

    data = rawData.map(d => {

        const total = +d["総人口"];
        const children = +d["15歳未満人口"];

        return {

            city: d["市区町村"],

            total: total,

            children: children,

            working: +d["15〜64歳人口"],

            elderly: +d["65歳以上人口"],

            elementarySchools: +d["小学校数"],

            elementaryStudents: +d["小学校児童数"],

            juniorSchools: +d["中学校数"],

            juniorStudents: +d["中学校生徒数"],

            kindergartens: +d["幼稚園数"],
            kindergartenStudents: +d["幼稚園在園者数"],

            highSchools: +d["高等学校数"],

            highStudents: +d["高等学校生徒数"],

            nurseries: +d["保育所等数（基本票）"],

            // 割合
            childRatio:
                children / total * 100,

            workingRatio:
                +d["15〜64歳人口"] / total * 100,

            elderlyRatio:
                +d["65歳以上人口"] / total * 100,

            // 1校あたり児童数
            studentsPerElementarySchool:
                +d["小学校児童数"] /
                +d["小学校数"]

        };

    });


    // 戸田市を取得
    toda = data.find(
        d => d.city === "戸田市"
    );


    // データ確認
    console.log("読み込んだデータ:", data);
    console.log("戸田市:", toda);


    // 各グラフを描画
    drawBeeswarm();
    drawPopulationChart();
    drawSchoolScatter();
    updateStats();

});


// ==========================================
// ① Beeswarm Chart
// ==========================================

function drawBeeswarm() {

    const container =
    document.getElementById("beeswarm");

    const width = Math.min(
        container.clientWidth,
        900
    );
    
    const height = 280;

    const margin = {
        top: 40,
        right: 30,
        bottom: 40,
        left: 30
    };


    const svg = d3.select("#beeswarm")
    .append("svg")
    .attr("width", width)
    .attr("height", height)
    .attr(
        "viewBox",
        `0 0 ${width} ${height}`
    )
    .style("display", "block")
    .style("margin", "0 auto");


    // X軸
    const x = d3.scaleLinear()
        .domain([
            d3.min(data, d => d.childRatio),
            d3.max(data, d => d.childRatio)
        ])
        .range([
            margin.left,
            width - margin.right
        ]);


    // シミュレーション
    const simulation = d3.forceSimulation(data)

        .force(
            "x",
            d3.forceX(
                d => x(d.childRatio)
            ).strength(1)
        )

        .force(
            "y",
            d3.forceY(
                height / 2
            ).strength(0.08)
        )

        .force(
            "collide",
            d3.forceCollide(8)
        )

        .stop();


    // 100回ほど計算
    for (let i = 0; i < 120; i++) {
        simulation.tick();
    }


    // 点
    svg.selectAll(".city-dot")
        .data(data)
        .enter()
        .append("circle")
        .attr("class", "city-dot")

        .attr("cx", d => d.x)

        .attr("cy", d => d.y)

        .attr("r", d =>
            d.city === "戸田市"
                ? 10
                : 5
        )

        .attr("fill", d =>
            d.city === "戸田市"
                ? "#e58c57"
                : "#cbd7da"
        )

        .attr("stroke", d =>
            d.city === "戸田市"
                ? "#ffffff"
                : "none"
        )

        .attr("stroke-width", 3)

        .style("cursor", "pointer")

        .on("mouseenter", function(event, d) {

            d3.select(this)
                .transition()
                .duration(150)
                .attr(
                    "r",
                    d.city === "戸田市"
                        ? 13
                        : 8
                );


            tooltip
                .style("opacity", 1)
                .style(
                    "transform",
                    "translateY(0)"
                )
                .html(`
                    <strong>${d.city}</strong><br>
                    15歳未満人口割合：
                    ${d.childRatio.toFixed(1)}%
                `);

        })

        .on("mousemove", event => {

            tooltip
                .style(
                    "left",
                    `${event.clientX + 15}px`
                )
                .style(
                    "top",
                    `${event.clientY + 15}px`
                );

        })

        .on("mouseleave", function(event, d) {

            d3.select(this)
                .transition()
                .duration(150)
                .attr(
                    "r",
                    d.city === "戸田市"
                        ? 10
                        : 5
                );

            tooltip
                .style("opacity", 0);

        });


    // 戸田市ラベル
    svg.append("text")
        .attr(
            "x",
            toda.x
        )
        .attr(
            "y",
            toda.y - 18
        )
        .attr(
            "text-anchor",
            "middle"
        )
        .attr(
            "font-size",
            12
        )
        .attr(
            "font-weight",
            700
        )
        .attr(
            "fill",
            "#e58c57"
        )
        .text("戸田市");


    // 軸
    const axis = d3.axisBottom(x)
        .ticks(5)
        .tickFormat(
            d => `${d.toFixed(0)}%`
        );


    svg.append("g")
        .attr(
            "transform",
            `translate(0,${height - 20})`
        )
        .call(axis)

        .call(
            g => g
                .select(".domain")
                .attr(
                    "stroke",
                    "#d9e0e2"
                )
        )

        .call(
            g => g
                .selectAll("line")
                .attr(
                    "stroke",
                    "#d9e0e2"
                )
        )

        .call(
            g => g
                .selectAll("text")
                .attr(
                    "fill",
                    "#8b989d"
                )
                .attr(
                    "font-size",
                    10
                )
        );


    // 戸田市の数字
    document.getElementById(
        "todaRatio"
    ).textContent =
        `${toda.childRatio.toFixed(1)}%`;

}


// ==========================================
// ② 人口構成
// ==========================================

function drawPopulationChart() {

    const container =
        document.getElementById(
            "populationChart"
        );

    const width = Math.min(
        container.clientWidth,
        850
    );

    const height = 280;


    const svg = d3.select(
        "#populationChart"
    )
        .append("svg")
        .attr(
            "viewBox",
            `0 0 ${width} ${height}`
        );


    const values = [

        {
            name: "0〜14歳",
            value: toda.children,
            color: "#e58c57"
        },

        {
            name: "15〜64歳",
            value: toda.working,
            color: "#326b73"
        },

        {
            name: "65歳以上",
            value: toda.elderly,
            color: "#a9b5b8"
        }

    ];


    const x = d3.scaleLinear()
        .domain([
            0,
            d3.max(
                values,
                d => d.value
            )
        ])
        .range([
            0,
            width - 250
        ]);


    const g = svg.append("g")
        .attr(
            "transform",
            "translate(170,20)"
        );


    values.forEach((d, i) => {

        const y = i * 60;


        g.append("rect")

            .attr(
                "x",
                0
            )

            .attr(
                "y",
                y
            )

            .attr(
                "width",
                x(d.value)
            )

            .attr(
                "height",
                30
            )

            .attr(
                "rx",
                15
            )

            .attr(
                "fill",
                d.color
            );


        g.append("text")

            .attr(
                "x",
                -15
            )

            .attr(
                "y",
                y + 21
            )

            .attr(
                "text-anchor",
                "end"
            )

            .attr(
                "font-size",
                13
            )

            .attr(
                "fill",
                "#65737a"
            )

            .text(d.name);


        g.append("text")

            .attr(
                "x",
                x(d.value) + 10
            )

            .attr(
                "y",
                y + 21
            )

            .attr(
                "font-size",
                12
            )

            .attr(
                "font-weight",
                700
            )

            .attr(
                "fill",
                "#26343b"
            )

            .text(
                d.value.toLocaleString()
                + "人"
            );

    });


    // サマリー
    document.getElementById(
        "childPopulation"
    ).textContent =
        toda.children.toLocaleString();

    document.getElementById(
        "workingPopulation"
    ).textContent =
        toda.working.toLocaleString();

    document.getElementById(
        "elderlyPopulation"
    ).textContent =
        toda.elderly.toLocaleString();

}


// ==========================================
// ③ 学校 Scatter Plot
// ==========================================

function drawSchoolScatter() {

    const container =
        document.getElementById(
            "schoolScatter"
        );

    const width = Math.min(
        container.clientWidth,
        850
    );

    const height = 320;


    const margin = {
        top: 30,
        right: 40,
        bottom: 70,
        left: 80
    };


    const svg = d3.select(
    "#schoolScatter"
)
    .append("svg")
    .attr(
        "width",
        width
    )
    .attr(
        "height",
        height
    )
    .attr(
        "viewBox",
        `0 0 ${width} ${height}`
    )
    .style(
        "margin",
        "0 auto"
    );


    // X = 子どもの割合
    const x = d3.scaleLinear()
        .domain([
            d3.min(
                data,
                d => d.childRatio
            ) * 0.95,

            d3.max(
                data,
                d => d.childRatio
            ) * 1.05
        ])
        .range([
            margin.left,
            width - margin.right
        ]);


    // Y = 1校あたり児童数
    const y = d3.scaleLinear()
        .domain([
            0,

            d3.max(
                data,
                d =>
                    d.studentsPerElementarySchool
            ) * 1.1
        ])
        .range([
            height - margin.bottom,
            margin.top
        ]);


    // 背景のグリッド
    svg.append("g")
        .attr(
            "transform",
            `translate(0,${height - margin.bottom})`
        )
        .call(
            d3.axisBottom(x)
                .ticks(6)
                .tickFormat(
                    d => `${d.toFixed(0)}%`
                )
        )
        .call(
            g => g.select(".domain")
                .attr(
                    "stroke",
                    "#d9e0e2"
                )
        );


    svg.append("g")
        .attr(
            "transform",
            `translate(${margin.left},0)`
        )
        .call(
            d3.axisLeft(y)
                .ticks(6)
                .tickFormat(
                    d =>
                        `${Math.round(d)}人`
                )
        )
        .call(
            g => g.select(".domain")
                .attr(
                    "stroke",
                    "#d9e0e2"
                )
        );


    // 点
    svg.selectAll(".scatter-dot")

        .data(data)

        .enter()

        .append("circle")

        .attr(
            "cx",
            d => x(d.childRatio)
        )

        .attr(
            "cy",
            d =>
                y(
                    d.studentsPerElementarySchool
                )
        )

        .attr(
            "r",
            d =>
                d.city === "戸田市"
                    ? 11
                    : 5
        )

        .attr(
            "fill",
            d =>
                d.city === "戸田市"
                    ? "#e58c57"
                    : "#cbd7da"
        )

        .style(
            "cursor",
            "pointer"
        )

        .on("mouseenter", function(event, d) {

            d3.select(this)
                .transition()
                .attr(
                    "r",
                    d.city === "戸田市"
                        ? 14
                        : 8
                );


            tooltip
                .style(
                    "opacity",
                    1
                )
                .html(`
                    <strong>${d.city}</strong><br>
                    15歳未満人口割合：
                    ${d.childRatio.toFixed(1)}%<br>
                    1校あたり児童数：
                    ${Math.round(
                        d.studentsPerElementarySchool
                    )}人
                `);

        })

        .on("mousemove", event => {

            tooltip
                .style(
                    "left",
                    `${event.clientX + 15}px`
                )
                .style(
                    "top",
                    `${event.clientY + 15}px`
                );

        })

        .on("mouseleave", function(event, d) {

            d3.select(this)
                .transition()
                .attr(
                    "r",
                    d.city === "戸田市"
                        ? 11
                        : 5
                );

            tooltip
                .style(
                    "opacity",
                    0
                );

        });


    // X軸ラベル
    svg.append("text")
        .attr(
            "x",
            width / 2
        )
        .attr(
            "y",
            height - 20
        )
        .attr(
            "text-anchor",
            "middle"
        )
        .attr(
            "fill",
            "#718087"
        )
        .attr(
            "font-size",
            12
        )
        .text(
            "15歳未満人口の割合"
        );


    // Y軸ラベル
    svg.append("text")
        .attr(
            "transform",
            "rotate(-90)"
        )
        .attr(
            "x",
            -height / 2
        )
        .attr(
            "y",
            20
        )
        .attr(
            "text-anchor",
            "middle"
        )
        .attr(
            "fill",
            "#718087"
        )
        .attr(
            "font-size",
            12
        )
        .text(
            "1校あたり児童数"
        );


    // 戸田市ラベル
    svg.append("text")
        .attr(
            "x",
            x(toda.childRatio)
        )
        .attr(
            "y",
            y(
                toda.studentsPerElementarySchool
            ) - 18
        )
        .attr(
            "text-anchor",
            "middle"
        )
        .attr(
            "font-size",
            12
        )
        .attr(
            "font-weight",
            700
        )
        .attr(
            "fill",
            "#e58c57"
        )
        .text(
            "戸田市"
        );

}


// ==========================================
// ④ 数字カード
// ==========================================

function updateStats() {
    document.getElementById(
        "kindergartens"
    ).textContent =
        toda.kindergartens;

    document.getElementById(
        "kindergartenStudents"
    ).textContent =
        toda.kindergartenStudents
            .toLocaleString();

    document.getElementById(
        "elementarySchools"
    ).textContent =
        toda.elementarySchools;


    document.getElementById(
        "elementaryStudents"
    ).textContent =
        toda.elementaryStudents
            .toLocaleString();


    document.getElementById(
        "juniorSchools"
    ).textContent =
        toda.juniorSchools;


    // 中学校生徒数
    document.getElementById(
        "juniorStudents"
    ).textContent =
        toda.juniorStudents
            .toLocaleString();


    document.getElementById(
        "nurseries"
    ).textContent =
        toda.nurseries;

}