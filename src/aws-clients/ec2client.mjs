import { EC2Client, DescribeInstancesCommand, AssociateAddressCommand } from "@aws-sdk/client-ec2";

/**
 * 
 * @param {String} region Region where to get the EC2 Instance Tags from
 * @param {String} ec2InstanceId Id of the EC2 Instance
 * @returns Object containing the public ip and the tags of the instance
 */
const getEC2Tags = async(region, ec2InstanceId) => {
    // AWS SDK Client for EC2
    const ec2Client = new EC2Client({ region });
    // Filter for the DescribeInstanceCommand
    const input = {
        InstanceIds: [
            ec2InstanceId,
        ],
    };
    // Create Command for EC2 Client
    const command = new DescribeInstancesCommand(input);
    try {
        // Execture the Command
        const response = await ec2Client.send(command);
        // Get tags from the response
        return response.Reservations[0].Instances[0].Tags;
    } catch (error) {
        throw new Error(error);
    }
}

const associateEIPAddress = async(region, allocationId, ec2InstanceId) =>{
    const ec2Client = new EC2Client({region});
    const command = new AssociateAddressCommand({
        AllocationId: allocationId,
        InstanceId: ec2InstanceId,
        AllowReassociation: true
    });
    try {
        const response = await ec2Client.send(command);
        console.log('Allocation ID', allocationId, 'is now associated to instance', ec2InstanceId, 'Response: ', response);
      } catch (err) {
        console.error(err);
      }
}

export {
    getEC2Tags,
    associateEIPAddress
}