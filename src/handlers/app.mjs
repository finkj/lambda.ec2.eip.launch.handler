import * as fs from "fs";

import { getEC2Tags, associateEIPAddress } from "../aws-clients/ec2client.mjs";

const config = JSON.parse(fs.readFileSync("./handlers/config.json"));
const TagsFilter = process.env.TagsFilter;


export const handler = async (event) => {
    // Log Event 
    console.log("EC2InstanceLaunchSuccessful: " + JSON.stringify(event));
    // Start the Handling of the Event
    const result = await EC2LaunchHandler(event);
    // Return the result for further processing (not yet in place)
    return result;
}

// Lambda Function to Handle EC2InstanceLaunchSuccessful Events of AWS Autoscaling Groups
/**
 * 
 * @param {*} event AWS Eventbridge Event
 * @returns result of the handling
 */
const EC2LaunchHandler= async (event) => {
    // Get InstanceId of the Event
    const ec2InstanceId = event.detail.EC2InstanceId;
    // Get Region of the Event
    const region = event.region;
    // Call Function to get more details of the new EC2 Instance
    const tags = await getEC2Tags(region, ec2InstanceId);
    // As i only want to change the EIP for one of my applications, 
    // i'm checking based on the tags if it is a instance assigned to the applications autoscaling group.
    if (isRightInstance(tags)) {
        await associateEIPAddress(region, config.eip, ec2InstanceId)
        // Return success for further handling (not in place)
        return {
            successful: true,
            reason: "Right Instance",
            ec2InstanceId,
            region
        };
    } else {
        console.log("WrongInstance");
        // Return insuccess for further handling (insucess means not a instance of my application)
        return {
            successful: false,
            reason: "Wrong Instance",
            ec2InstanceId,
            region
        };
    }
}

/**
 * 
 * @param {Array} tags Containing the Tags of an EC2 Instance
 * @returns boolean if it is a Instance belonging to my application
 */
const isRightInstance = (tags) => {
    return tags.some(tag => tag.Value.includes(TagsFilter));
  }