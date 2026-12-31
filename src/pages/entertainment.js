import { useState,useEffect } from "react";
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';

function Entertainment(){
    return(
    <>
    <br></br>
    <h1 style={{textAlign : "center"}}><b> Entertainment News</b> </h1>
    <Entnews/>
    </>
    );
}


function Entnews(){
    const [data , setdata] = useState([]);

    const api = () => {
    fetch("https://gnews.io/api/v4/top-headlines?category=entertainment&lang=en&apikey=29397023924adf4e08a467056e8fbcbc")
    .then((response) => response.json())
    .then((json) => {
        if(json.articles){
            setdata(json.articles);
        }
    }).catch((error) => {
        console.error("Error : ",error);
    })

    }

    useEffect(() => {
        api();
        const interval = setInterval(() => {
            api();
        },1000000)
        return () => clearInterval(interval);
    },[]);
    return(
    <>
        <Row xs={1} md={3} className="g-4">
        {data.map((item,i) => ( 
        <Col key={i}>
          <Card>
            <Card.Img variant="top" src={item.image} />
            <Card.Body>
              <Card.Title>{item.title}</Card.Title>
              <Card.Text>
                {item.description}
              </Card.Text>
              <Card.Text>
                {item.content}
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>))
       
        }
    </Row>
    </>
    );
}


export default  Entertainment;